# IPC Debugger - Complete Demo Guide

## 🎯 Overview

This guide will walk you through a complete demonstration of the IPC Debugger, showcasing all features including deadlock detection, process starvation, queue overflow, resource blocking, and real-time visualizations.

---

## 🚀 Quick Start

### 1. Start the Servers
```bash
# Terminal 1: Backend
cd backend
python main.py

# Terminal 2: Frontend
npm run dev
```

### 2. Open Browser
Navigate to: **http://localhost:3000**

---

## 📚 Demo Scenarios

### Scenario 1: Deadlock Detection 🔴

**What it demonstrates:** Circular dependency causing system deadlock

**Steps:**
1. Click **"📚 Demo Scenarios"** button in the header
2. Select **"Deadlock Scenario"**
3. Observe the graph:
   - 3 Processes (A, B, C)
   - 1 Shared Memory
   - Circular connections: A→B→C→A
4. Click **"Start"** to begin simulation
5. Click **"Charts"** button to open charts panel

**What to watch for:**
- ✅ Red "DEADLOCK" events in logs
- ✅ Critical severity indicators
- ✅ Event count increasing in real-time chart
- ✅ Deadlock alert banner in charts panel
- ✅ Circular dependency visualization

**Expected Results:**
- Deadlock events appear within seconds
- Charts show critical severity spikes
- System identifies circular wait condition
- Related nodes highlighted in events

---

### Scenario 2: Process Starvation ⏰

**What it demonstrates:** Low-priority process waiting indefinitely

**Steps:**
1. Open **"📚 Demo Scenarios"**
2. Select **"Process Starvation"**
3. Observe the graph:
   - High-Priority Process
   - Low-Priority Process
   - Priority Queue
   - Shared Resource
4. Start simulation

**What to watch for:**
- ✅ Orange "STARVATION" events
- ✅ Wait time increasing for low-priority process
- ✅ Wait Time Analysis chart showing delays
- ✅ Average wait time metrics

**Expected Results:**
- Starvation events for low-priority process
- Wait times exceed 300ms threshold
- Charts show wait time distribution
- High-priority process gets preferential access

---

### Scenario 3: Queue Overflow 📊

**What it demonstrates:** Message queue exceeding capacity

**Steps:**
1. Open **"📚 Demo Scenarios"**
2. Select **"Queue Overflow"**
3. Observe the graph:
   - 3 Producer processes
   - 1 Small queue (capacity: 20)
   - 1 Slow consumer
4. Start simulation

**What to watch for:**
- ✅ Yellow "QUEUE_OVERFLOW" warnings
- ✅ Queue capacity percentage (>80%)
- ✅ Multiple producers sending to same queue
- ✅ Animated packets flowing rapidly

**Expected Results:**
- Queue overflow warnings appear
- Charts show queue utilization
- Producers overwhelm consumer
- System detects capacity issues

---

### Scenario 4: Resource Blocking ⚠️

**What it demonstrates:** Multiple processes competing for resources

**Steps:**
1. Open **"📚 Demo Scenarios"**
2. Select **"Resource Blocking"**
3. Observe the graph:
   - 3 Processes
   - 1 Shared Memory
   - All processes connected to same resource
4. Start simulation

**What to watch for:**
- ✅ Yellow "BLOCKING" events
- ✅ Multiple processes waiting
- ✅ Blocked Resources chart
- ✅ Resource contention indicators

**Expected Results:**
- Blocking events for waiting processes
- Charts show resource contention
- Multiple processes compete for access
- Wait times accumulate

---

### Scenario 5: Complex System ⚡

**What it demonstrates:** Large system with multiple issues

**Steps:**
1. Open **"📚 Demo Scenarios"**
2. Select **"Complex System"**
3. Observe the graph:
   - 6 Processes
   - 3 Queues
   - 2 Memory segments
   - Multiple connections
   - Some circular dependencies
4. Start simulation

**What to watch for:**
- ✅ Multiple event types simultaneously
- ✅ All severity levels (critical, error, warning)
- ✅ Complex interaction patterns
- ✅ Real-time charts showing trends

**Expected Results:**
- Mix of deadlocks, blocking, and overflow
- Charts show comprehensive system state
- Multiple issues detected concurrently
- System handles complex scenarios

---

## 📊 Real-Time Visualizations

### Stats Panel (Right Sidebar)

**Location:** Click "Stats" button in header

**Displays:**
- 📈 Total Nodes count
- 🔗 Total Connections count
- 🔴 Critical events count
- ⚠️ Warning events count

**Updates:** Real-time as simulation runs

---

### Charts Panel (Right Sidebar)

**Location:** Click "Charts" button in header

**Features:**

1. **Real-Time Event Tracking**
   - Line graph showing events over time
   - Updates every 100ms
   - Shows current and max values
   - Grid background for reference

2. **Events by Type**
   - Bar chart of event categories
   - Color-coded by severity
   - Shows: deadlock, starvation, blocking, queue-overflow
   - Percentage-based visualization

3. **Wait Time Analysis**
   - Top 5 processes by wait time
   - Shows milliseconds waited
   - Average wait time calculation
   - Purple gradient bars

4. **Blocked Resources**
   - Resources with contention
   - Number of times blocked
   - Red gradient indicators
   - Sorted by frequency

5. **Severity Distribution**
   - 3-column grid layout
   - Critical (red), Error (orange), Warning (yellow)
   - Large number display
   - Color-coded backgrounds

6. **Simulation Timeline**
   - Current simulation time
   - Running/Paused/Stopped status
   - Progress bar (0-10000ms)
   - Cyan gradient indicator

7. **Deadlock Alert**
   - Appears when deadlock detected
   - Red alert banner
   - Shows deadlock count
   - Prominent warning icon

---

## 🎮 Interactive Features

### Node Management

**Add Nodes:**
- Click "Process", "Queue", or "Memory" buttons
- Nodes appear at random positions
- Drag to reposition

**Create Connections:**
- Drag from one node's edge
- Drop on another node
- Connection line appears

**Move Nodes:**
- Click and drag any node
- Position updates in real-time
- Connections follow nodes

---

### Message Handling

**Send Immediate Message:**
1. Select source node
2. Select target node
3. Type message text
4. Click "Send Message"
5. Watch animated packet flow

**Schedule Message:**
1. Switch to "Schedule" tab
2. Select source and target
3. Enter message text
4. Set schedule time (ms)
5. Click "Schedule Message"
6. Message sends at specified time

---

### Simulation Controls

**Start:**
- Begins simulation
- Time counter starts
- Events begin generating
- Packets animate

**Pause:**
- Freezes simulation
- Time stops
- Can resume later
- Data preserved

**Resume:**
- Continues from pause point
- Time resumes
- Events continue

**Stop:**
- Completely stops simulation
- Resets to initial state
- Clears animated packets
- Ready for new scenario

---

## 📋 Logs Panel

**Location:** Click "Logs" button in header

**Features:**
- Real-time event stream
- Color-coded by severity
- Timestamp and node ID
- Wait time information
- Auto-scroll to latest
- Scheduled messages list

**Event Details:**
- Event type (uppercase)
- Descriptive message
- Node identifier
- Timestamp in milliseconds
- Wait time (if applicable)

---

## 🎨 Visual Indicators

### Connection Status
- 🟢 **Green "● Online"** - Backend connected
- 🔴 **Red "○ Offline"** - Backend disconnected
- 🟡 **Yellow Banner** - Connection issues

### Event Severity
- 🔴 **Red** - Critical (deadlocks)
- 🟠 **Orange** - Error (starvation)
- 🟡 **Yellow** - Warning (blocking, overflow)
- 🔵 **Blue** - Info (general events)

### Node Types
- 🔵 **Blue** - Process nodes
- 🟣 **Purple** - Queue nodes
- 🔷 **Cyan** - Memory nodes

### Simulation Status
- 🟢 **Running** - Active simulation
- 🟡 **Paused** - Temporarily stopped
- ⚪ **Stopped** - Not running

---

## 🎯 Demo Script (5-Minute Presentation)

### Minute 1: Introduction
"Welcome to the IPC Debugger - a tool for visualizing and analyzing inter-process communication issues."

**Actions:**
- Show the main interface
- Point out key areas: canvas, sidebar, controls
- Highlight connection status

### Minute 2: Deadlock Demo
"Let's start with the most critical issue - deadlocks."

**Actions:**
- Open Demo Scenarios
- Load Deadlock Scenario
- Start simulation
- Open Charts panel
- Point out deadlock detection

### Minute 3: Real-Time Visualizations
"The system provides real-time charts and graphs."

**Actions:**
- Show Real-Time Event Tracking graph
- Explain Events by Type chart
- Highlight Severity Distribution
- Show Deadlock Alert banner

### Minute 4: Other Scenarios
"The system detects multiple types of issues."

**Actions:**
- Stop current simulation
- Load Queue Overflow scenario
- Start simulation
- Show queue overflow warnings
- Open Logs panel

### Minute 5: Complex System
"Finally, let's see a complex system with multiple issues."

**Actions:**
- Load Complex System scenario
- Start simulation
- Show all charts updating
- Highlight multiple event types
- Demonstrate stop button

**Closing:**
"The IPC Debugger helps identify and visualize communication issues in real-time, making it easier to understand and debug complex systems."

---

## 🔍 Troubleshooting Demo Issues

### No Events Appearing
- ✅ Check simulation is running (not paused)
- ✅ Verify backend connection (green indicator)
- ✅ Ensure nodes and connections exist
- ✅ Wait a few seconds for events to generate

### Charts Not Updating
- ✅ Click "Charts" button to open panel
- ✅ Verify simulation is running
- ✅ Check browser console for errors
- ✅ Refresh page if needed

### Animated Packets Not Showing
- ✅ Ensure connections exist between nodes
- ✅ Verify simulation is running
- ✅ Check that nodes are visible on canvas
- ✅ Look for cyan/blue animated dots

### Backend Disconnected
- ✅ Check backend server is running
- ✅ Visit http://localhost:8000/health
- ✅ Restart backend if needed
- ✅ Frontend will auto-reconnect

---

## 📸 Screenshot Checklist

For documentation or presentations, capture:

1. ✅ Main interface with demo graph loaded
2. ✅ Deadlock scenario with red events
3. ✅ Charts panel with all visualizations
4. ✅ Real-time graph showing trends
5. ✅ Logs panel with color-coded events
6. ✅ Demo Scenarios selection screen
7. ✅ Complex system with multiple nodes
8. ✅ Animated packets in motion

---

## 🎓 Educational Use Cases

### For Students
- Learn about IPC concepts
- Visualize deadlock conditions
- Understand resource contention
- See real-time system behavior

### For Teachers
- Demonstrate IPC issues visually
- Show multiple scenarios quickly
- Use real-time charts for explanation
- Interactive learning experience

### For Developers
- Debug IPC issues
- Analyze system behavior
- Test different configurations
- Identify bottlenecks

---

## 🚀 Advanced Demo Tips

### Create Custom Scenarios
1. Click "Clear All" to start fresh
2. Add nodes manually
3. Create specific connection patterns
4. Test your own scenarios

### Compare Scenarios
1. Load scenario A
2. Start simulation and observe
3. Stop simulation
4. Load scenario B
5. Compare results

### Long-Running Tests
1. Load Complex System
2. Start simulation
3. Let run for 5+ minutes
4. Observe trends in charts
5. Check for memory leaks

### Performance Testing
1. Add 20+ nodes manually
2. Create many connections
3. Start simulation
4. Monitor browser performance
5. Check responsiveness

---

## ✅ Demo Checklist

Before presenting:
- [ ] Both servers running
- [ ] Browser open at localhost:3000
- [ ] Green connection indicator visible
- [ ] No console errors
- [ ] Demo Scenarios button visible
- [ ] Charts panel tested
- [ ] Logs panel tested
- [ ] All scenarios load correctly
- [ ] Stop button works
- [ ] Real-time graphs update

---

## 📞 Support During Demo

If issues occur during demo:
1. **Backend disconnects:** Restart backend, frontend auto-reconnects
2. **Charts freeze:** Refresh browser page
3. **Nodes disappear:** Click "Load Demo Graph" or reload scenario
4. **Simulation won't start:** Check backend connection, try stop then start
5. **Performance issues:** Close other browser tabs, restart servers

---

## 🎉 Demo Success Indicators

You'll know the demo is successful when:
- ✅ Audience sees deadlock detection in action
- ✅ Real-time charts update smoothly
- ✅ Multiple scenarios demonstrated
- ✅ All event types shown
- ✅ Visual indicators clear and understandable
- ✅ No technical issues
- ✅ Questions answered with live examples

---

**Ready to demo! Good luck! 🚀**
