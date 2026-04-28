from enum import Enum
from typing import Any, List, Optional, Union, Dict
from pydantic import BaseModel


class NodeType(str, Enum):
    PROCESS = "process"
    QUEUE = "queue"
    MEMORY = "memory"


class ProcessNode(BaseModel):
    id: str
    type: NodeType = NodeType.PROCESS
    name: str
    pid: int
    x: float
    y: float
    color: str = "from-blue-600 to-blue-800"
    description: Optional[str] = None
    waitTime: Optional[int] = 0


class QueueNode(BaseModel):
    id: str
    type: NodeType = NodeType.QUEUE
    name: str
    capacity: int
    x: float
    y: float
    currentSize: int = 0
    color: str = "from-purple-600 to-purple-800"


class SharedMemoryNode(BaseModel):
    id: str
    type: NodeType = NodeType.MEMORY
    name: str
    size: int
    x: float
    y: float
    color: str = "from-cyan-600 to-cyan-800"


Node = Union[ProcessNode, QueueNode, SharedMemoryNode]


class Connection(BaseModel):
    id: str
    source: str
    target: str
    sourcePort: Optional[str] = None
    targetPort: Optional[str] = None
    messageType: Optional[str] = None


class Message(BaseModel):
    id: str
    sourceNodeId: str
    targetNodeId: str
    payload: dict = {}
    timestamp: int
    priority: int = 0


class ScheduledMessage(BaseModel):
    id: str
    sourceNodeId: str
    targetNodeId: str
    payload: dict = {}
    timestamp: int
    priority: int = 0
    scheduledTime: int
    isProcessed: bool = False
    processedAt: Optional[int] = None


class GraphState(BaseModel):
    nodes: List[Union[ProcessNode, QueueNode, SharedMemoryNode]]
    connections: List[Connection]
    messages: List[Message]
    scheduledMessages: Optional[List[ScheduledMessage]] = None


class SimulationEventType(str, Enum):
    DEADLOCK = "deadlock"
    RACE_CONDITION = "race-condition"
    QUEUE_OVERFLOW = "queue-overflow"
    STARVATION = "starvation"
    BLOCKING = "blocking"


class SimulationEventSeverity(str, Enum):
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


class SimulationEvent(BaseModel):
    type: SimulationEventType
    nodeId: str
    message: str
    timestamp: int
    severity: SimulationEventSeverity
    waitTime: Optional[int] = None
    resourceBlocked: Optional[List[str]] = None
    relatedNodes: Optional[List[str]] = None


class SimulationState(BaseModel):
    isRunning: bool = False
    isPaused: bool = False
    currentTime: int = 0
    events: List[SimulationEvent] = []
    animatingMessages: List[str] = []
    processWaitTimes: Dict[str, int] = {}
    blockedResources: Dict[str, List[str]] = {}


class AnimatedPacket(BaseModel):
    id: str
    from_node: str
    to_node: str
    progress: float  # 0-1
    timestamp: int
    messageData: dict = {}
