import asyncio
import json
import random
import time
import uuid
from typing import Dict, List, Set, Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

from models import (
    Node,
    Connection,
    Message,
    ScheduledMessage,
    GraphState,
    SimulationEvent,
    SimulationState,
    SimulationEventType,
    SimulationEventSeverity,
    AnimatedPacket,
    ProcessNode,
    QueueNode,
    SharedMemoryNode,
)

# Initialize FastAPI app
app = FastAPI(title="IPC Debugger API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
current_graph_state: GraphState = GraphState(nodes=[], connections=[], messages=[])
simulation_state: SimulationState = SimulationState()
connected_websockets: Set[WebSocket] = set()
simulation_task: Optional[asyncio.Task] = None


class DeadlockDetector:
    """Detects deadlocks in the IPC system"""
    
    def __init__(self, nodes: List[Node], connections: List[Connection]):
        self.nodes = nodes
        self.connections = connections
        self.node_map = {n.id: n for n in nodes}
    
    def detect_cycles(self) -> List[List[str]]:
        """Detect cycles in the dependency graph"""
        cycles = []
        visited = set()
        rec_stack = set()
        path = []
        
        def dfs(node_id: str):
            visited.add(node_id)
            rec_stack.add(node_id)
            path.append(node_id)
            
            # Find outgoing connections
            for conn in self.connections:
                if conn.source == node_id:
                    if conn.target not in visited:
                        dfs(conn.target)
                    elif conn.target in rec_stack:
                        # Cycle detected
                        cycle_start = path.index(conn.target)
                        cycles.append(path[cycle_start:] + [conn.target])
            
            path.pop()
            rec_stack.remove(node_id)
        
        for node in self.nodes:
            if node.id not in visited:
                dfs(node.id)
        
        return cycles
    
    def detect_resource_contention(self, blocked_processes: set, process_waiting_for: dict) -> List[tuple]:
        """Detect if multiple processes are waiting for the same resources"""
        contention = []
        resource_waiters = {}
        
        for proc_id, waiting_for in process_waiting_for.items():
            for resource in waiting_for:
                if resource not in resource_waiters:
                    resource_waiters[resource] = []
                resource_waiters[resource].append(proc_id)
        
        # Find resources with multiple waiters
        for resource, waiters in resource_waiters.items():
            if len(waiters) > 1:
                contention.append((resource, waiters))
        
        return contention
    
    def detect_wait_chains(self, process_waiting_for: dict) -> List[List[str]]:
        """Detect wait chains (A waits for B, B waits for C, etc.)"""
        chains = []
        
        for start_proc in process_waiting_for:
            chain = [start_proc]
            current = start_proc
            visited = {start_proc}
            
            while current in process_waiting_for:
                next_resource = process_waiting_for[current][0] if process_waiting_for[current] else None
                if not next_resource:
                    break
                
                # Find who holds this resource
                next_proc = None
                for proc_id, resources in process_waiting_for.items():
                    if proc_id != current and any(r == next_resource for r in resources):
                        next_proc = proc_id
                        break
                
                if next_proc and next_proc not in visited:
                    chain.append(next_resource)
                    chain.append(next_proc)
                    visited.add(next_proc)
                    current = next_proc
                else:
                    break
            
            if len(chain) > 2:
                chains.append(chain)
        
        return chains


class SimulationEngine:
    """Simulates IPC behavior and detects issues"""
    
    def __init__(self, graph_state: GraphState):
        self.graph_state = graph_state
        self.node_map = {n.id: n for n in graph_state.nodes}
        self.queue_contents: Dict[str, List[Message]] = {}
        self.memory_usage: Dict[str, int] = {}
        self.blocked_processes: Set[str] = set()
        self.process_wait_times: Dict[str, int] = {}
        self.process_waiting_for: Dict[str, List[str]] = {}
        self.events: List[SimulationEvent] = []
        
        # Initialize queues and memory
        for node in graph_state.nodes:
            if node.type == "queue":
                self.queue_contents[node.id] = []
            elif node.type == "memory":
                self.memory_usage[node.id] = 0
    
    def detect_issues(self) -> List[SimulationEvent]:
        """Detect deadlocks, race conditions, queue overflow, etc."""
        issues = []
        timestamp = int(time.time() * 1000)
        
        # Simulate some processes getting blocked (for demo purposes)
        process_nodes = [n for n in self.graph_state.nodes if n.type == "process"]
        
        if process_nodes:
            # Randomly select some processes to be "waiting"
            num_waiting = random.randint(1, max(1, len(process_nodes) // 2))
            waiting_procs = random.sample(process_nodes, min(num_waiting, len(process_nodes)))
            
            for proc in waiting_procs:
                # Simulate waiting for a resource
                self.blocked_processes.add(proc.id)
                wait_time = random.randint(100, 500)
                self.process_wait_times[proc.id] = wait_time
                
                # Find what resource this process might be waiting for
                waiting_for = []
                outgoing_conns = [c for c in self.graph_state.connections if c.source == proc.id]
                if outgoing_conns:
                    waiting_for = [c.target for c in outgoing_conns]
                
                self.process_waiting_for[proc.id] = waiting_for
        
        # Check for deadlocks using cycle detection
        detector = DeadlockDetector(self.graph_state.nodes, self.graph_state.connections)
        cycles = detector.detect_cycles()
        
        if cycles:
            for cycle in cycles:
                issues.append(SimulationEvent(
                    type=SimulationEventType.DEADLOCK,
                    nodeId=cycle[0],
                    message=f"Deadlock cycle detected: {' -> '.join(cycle)}",
                    timestamp=timestamp,
                    severity=SimulationEventSeverity.CRITICAL,
                    relatedNodes=cycle,
                ))
        
        # Check for resource contention
        contention = detector.detect_resource_contention(self.blocked_processes, self.process_waiting_for)
        if contention:
            for resource, waiters in contention:
                issues.append(SimulationEvent(
                    type=SimulationEventType.BLOCKING,
                    nodeId=waiters[0],
                    message=f"Multiple processes waiting for resource {resource}: {', '.join(waiters)}",
                    timestamp=timestamp,
                    severity=SimulationEventSeverity.WARNING,
                    resourceBlocked=[resource],
                    relatedNodes=waiters,
                ))
        
        # Check for queue overflow
        for node_id, queue in self.queue_contents.items():
            node = self.node_map.get(node_id)
            if isinstance(node, QueueNode):
                if len(queue) > node.capacity * 0.8:
                    issues.append(SimulationEvent(
                        type=SimulationEventType.QUEUE_OVERFLOW,
                        nodeId=node_id,
                        message=f"Queue {node.name} is {len(queue)}/{node.capacity} items (80% full)",
                        timestamp=timestamp,
                        severity=SimulationEventSeverity.WARNING,
                    ))
        
        # Check for starvation (processes waiting too long)
        for proc_id in self.blocked_processes:
            wait_time = self.process_wait_times.get(proc_id, 0)
            if wait_time > 300:  # More than 300ms
                proc_name = self.node_map.get(proc_id, None)
                proc_name = proc_name.name if proc_name else proc_id
                issues.append(SimulationEvent(
                    type=SimulationEventType.STARVATION,
                    nodeId=proc_id,
                    message=f"Process '{proc_name}' is starving - waiting {wait_time}ms for resource",
                    timestamp=timestamp,
                    severity=SimulationEventSeverity.ERROR,
                    waitTime=wait_time,
                ))
        
        # Detect simple blocking
        if self.blocked_processes:
            for proc_id in list(self.blocked_processes)[:3]:  # Show top 3 blocked
                wait_time = self.process_wait_times.get(proc_id, 0)
                proc_name = self.node_map.get(proc_id, None)
                proc_name = proc_name.name if proc_name else proc_id
                
                if wait_time > 0 and not any(e.nodeId == proc_id and e.type == SimulationEventType.STARVATION for e in issues):
                    issues.append(SimulationEvent(
                        type=SimulationEventType.BLOCKING,
                        nodeId=proc_id,
                        message=f"Process '{proc_name}' is blocked - waiting {wait_time}ms",
                        timestamp=timestamp,
                        severity=SimulationEventSeverity.WARNING,
                        waitTime=wait_time,
                    ))
        
        return issues
    
    def simulate_message_flow(self) -> List[AnimatedPacket]:
        """Simulate message flow through the system"""
        packets = []
        timestamp = int(time.time() * 1000)
        
        # Create random messages flowing through connections
        if self.graph_state.connections:
            conn = random.choice(self.graph_state.connections)
            packet = AnimatedPacket(
                id=str(uuid.uuid4()),
                from_node=conn.source,
                to_node=conn.target,
                progress=random.uniform(0, 1),
                timestamp=timestamp,
                messageData={"payload": f"data_{random.randint(1, 100)}"},
            )
            packets.append(packet)
        
        return packets


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "service": "IPC Debugger Backend"}


@app.post("/api/graph")
async def update_graph(graph: GraphState):
    """Update the graph state"""
    global current_graph_state
    current_graph_state = graph
    return {"status": "ok", "message": "Graph updated"}


@app.get("/api/graph")
async def get_graph():
    """Get the current graph state"""
    return current_graph_state


@app.post("/api/simulation/start")
async def start_simulation():
    """Start the simulation"""
    global simulation_state, simulation_task
    
    simulation_state.isRunning = True
    simulation_state.isPaused = False
    simulation_state.currentTime = 0
    simulation_state.events = []
    
    if simulation_task is None or simulation_task.done():
        simulation_task = asyncio.create_task(run_simulation())
    
    return {"status": "ok", "message": "Simulation started"}


@app.post("/api/simulation/pause")
async def pause_simulation():
    """Pause the simulation"""
    global simulation_state
    simulation_state.isPaused = True
    return {"status": "ok", "message": "Simulation paused"}


@app.post("/api/simulation/resume")
async def resume_simulation():
    """Resume the simulation"""
    global simulation_state
    simulation_state.isPaused = False
    return {"status": "ok", "message": "Simulation resumed"}


@app.post("/api/simulation/stop")
async def stop_simulation():
    """Stop the simulation"""
    global simulation_state, simulation_task
    
    simulation_state.isRunning = False
    simulation_state.isPaused = False
    
    if simulation_task and not simulation_task.done():
        simulation_task.cancel()
        try:
            await simulation_task
        except asyncio.CancelledError:
            pass
        simulation_task = None
    
    return {"status": "ok", "message": "Simulation stopped"}


@app.get("/api/simulation/state")
async def get_simulation_state():
    """Get the current simulation state"""
    return simulation_state


@app.post("/api/graph/validate")
async def validate_graph(graph: GraphState):
    """Validate the graph and detect issues"""
    engine = SimulationEngine(graph)
    issues = engine.detect_issues()
    
    return {
        "valid": len(issues) == 0,
        "issues": issues,
        "nodeCount": len(graph.nodes),
        "connectionCount": len(graph.connections),
    }


async def run_simulation():
    """Main simulation loop"""
    global simulation_state, current_graph_state, connected_websockets
    
    try:
        while simulation_state.isRunning:
            if not simulation_state.isPaused:
                # Run simulation step
                engine = SimulationEngine(current_graph_state)
                issues = engine.detect_issues()
                packets = engine.simulate_message_flow()
                
                simulation_state.currentTime += 100  # Simulate 100ms time step
                simulation_state.events.extend(issues)
                
                # Process scheduled messages
                processed_messages = []
                if hasattr(current_graph_state, 'scheduledMessages') and current_graph_state.scheduledMessages:
                    for msg in current_graph_state.scheduledMessages:
                        if msg.scheduledTime <= simulation_state.currentTime and not msg.isProcessed:
                            msg.isProcessed = True
                            msg.processedAt = simulation_state.currentTime
                            current_graph_state.messages.append(
                                Message(
                                    id=msg.id,
                                    sourceNodeId=msg.sourceNodeId,
                                    targetNodeId=msg.targetNodeId,
                                    payload=msg.payload,
                                    timestamp=simulation_state.currentTime,
                                    priority=msg.priority,
                                )
                            )
                            processed_messages.append(msg)
                
                # Broadcast to all connected WebSocket clients
                message = {
                    "type": "simulation_update",
                    "data": {
                        "currentTime": simulation_state.currentTime,
                        "events": [e.dict() for e in issues],
                        "packets": [p.dict() for p in packets],
                        "processedMessages": [m.dict() for m in processed_messages],
                    },
                }
                
                # Send to all connected clients with error handling
                disconnected_clients = []
                for ws in list(connected_websockets):
                    try:
                        await ws.send_json(message)
                    except Exception as e:
                        print(f"Failed to send to client: {e}")
                        disconnected_clients.append(ws)
                
                # Remove disconnected clients
                for ws in disconnected_clients:
                    connected_websockets.discard(ws)
            
            # Simulation step interval
            await asyncio.sleep(0.1)
    except asyncio.CancelledError:
        print("Simulation task cancelled")
        raise
    except Exception as e:
        print(f"Simulation error: {e}")
        simulation_state.isRunning = False


@app.websocket("/ws/simulation")
async def websocket_simulation(websocket: WebSocket):
    """WebSocket endpoint for real-time simulation updates"""
    await websocket.accept()
    connected_websockets.add(websocket)
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle ping to keep connection alive
            if message.get("type") == "ping":
                await websocket.send_json({"type": "pong"})
                continue
            
            if message.get("type") == "get_state":
                await websocket.send_json({
                    "type": "state",
                    "data": {
                        "isRunning": simulation_state.isRunning,
                        "isPaused": simulation_state.isPaused,
                        "currentTime": simulation_state.currentTime,
                        "eventCount": len(simulation_state.events),
                    },
                })
            
            elif message.get("type") == "send_message":
                # Handle message sending
                msg_data = message.get("data", {})
                current_graph_state.messages.append(Message(
                    id=msg_data.get("id"),
                    sourceNodeId=msg_data.get("sourceNodeId"),
                    targetNodeId=msg_data.get("targetNodeId"),
                    payload=msg_data.get("payload", {}),
                    timestamp=msg_data.get("timestamp", simulation_state.currentTime),
                ))
                
                # Broadcast message to all clients
                await websocket.send_json({
                    "type": "message_sent",
                    "data": msg_data,
                })
            
            elif message.get("type") == "schedule_message":
                # Handle scheduled message
                msg_data = message.get("data", {})
                if not hasattr(current_graph_state, 'scheduledMessages'):
                    current_graph_state.scheduledMessages = []
                
                current_graph_state.scheduledMessages.append(ScheduledMessage(
                    id=msg_data.get("id"),
                    sourceNodeId=msg_data.get("sourceNodeId"),
                    targetNodeId=msg_data.get("targetNodeId"),
                    payload=msg_data.get("payload", {}),
                    timestamp=msg_data.get("timestamp", simulation_state.currentTime),
                    scheduledTime=msg_data.get("scheduledTime", 1000),
                ))
                
                # Broadcast scheduled message to all clients
                await websocket.send_json({
                    "type": "message_scheduled",
                    "data": msg_data,
                })
    
    except WebSocketDisconnect:
        connected_websockets.discard(websocket)
        print(f"WebSocket disconnected. Active connections: {len(connected_websockets)}")
    except Exception as e:
        print(f"WebSocket error: {e}")
        connected_websockets.discard(websocket)


if __name__ == "__main__":
    import sys
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False)
