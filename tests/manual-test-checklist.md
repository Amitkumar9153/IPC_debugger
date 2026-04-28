# IPC Debugger - Manual Test Checklist

## Test Date: ___________
## Tester: ___________

---

## 1. Server Startup Tests

### Backend Server
- [ ] Backend starts without errors
- [ ] Server runs on http://localhost:8000
- [ ] Health endpoint responds: http://localhost:8000/health
- [ ] No Python errors in console

**Expected Output:**
```
INFO:     Started server process [XXXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

### Frontend Server
- [ ] Frontend starts without errors
- [ ] Server runs on http://localhost:3000
- [ ] No compilation errors
- [ ] No React warnings in browser console

**Expected Output:**
```
▲ Next.js 16.2.4 (Turbopack)
- Local:         http://localhost:3000
✓ Ready in XXXms
```

---

## 2. Visual/UI Tests

### Initial Load
- [ ] Page loads without errors
- [ ] No blue dots visible on canvas background
- [ ] Background shows subtle grid lines (not dots)
- [ ] Demo graph loads automatically
- [ ] All UI panels are visible

### Connection Status
- [ ] Green "● Online" badge shows in sidebar
- [ ] No yellow warning banner at top
- [ ] Connection message shows: "Connected to simulation backend"

### Layout
- [ ] Left sidebar (Control Panel) displays correctly
- [ ] Center canvas area displays correctly
- [ ] Right sidebar (Stats/Charts) displays correctly
- [ ] All buttons are visible and styled correctly

---

## 3. Node Management Tests

### Adding Nodes
- [ ] Click "Process" button - new process node appears
- [ ] Click "Queue" button - new queue node appears
- [ ] Click "Memory" button - new memory node appears
- [ ] Each node has unique name and ID
- [ ] Nodes appear at random positions

### Node Interaction
- [ ] Nodes can be dragged around canvas
- [ ] Node positions update smoothly
- [ ] Nodes can be selected (highlight effect)
- [ ] Node details are visible

### Demo Graph
- [ ] Click "Load Demo Graph" button
- [ ] 4 nodes appear (2 processes, 1 queue, 1 memory)
- [ ] Connections between nodes are visible
- [ ] Graph layout is organized

---

## 4. Connection Tests

### Creating Connections
- [ ] Drag from one node to another
- [ ] Connection line appears
- [ ] Connection is stored in state
- [ ] Connection count updates in sidebar

### Connection Display
- [ ] Connections show as lines between nodes
- [ ] Lines are visible and styled correctly
- [ ] Animated when simulation is running

---

## 5. Simulation Control Tests

### Start Simulation
- [ ] Click "Start" button
- [ ] Button changes to "Pause"
- [ ] Stop button (red) appears next to Pause
- [ ] Simulation time starts incrementing
- [ ] Events start appearing in logs
- [ ] Animated packets flow between nodes

### Pause Simulation
- [ ] Click "Pause" button
- [ ] Button changes to "Resume"
- [ ] Simulation time stops incrementing
- [ ] Stop button remains visible
- [ ] Status shows "Paused"

### Resume Simulation
- [ ] Click "Resume" button
- [ ] Button changes back to "Pause"
- [ ] Simulation time continues from where it paused
- [ ] Events continue to generate

### Stop Simulation
- [ ] Click red "Stop" button
- [ ] Simulation completely stops
- [ ] Stop button disappears
- [ ] Button changes back to "Start"
- [ ] Time resets or stops

---

## 6. WebSocket Connection Tests

### Initial Connection
- [ ] WebSocket connects automatically on page load
- [ ] Connection status shows "● Online"
- [ ] No error messages in console
- [ ] Backend logs show: "Active connections: 1"

### Connection Stability
- [ ] Let simulation run for 2 minutes
- [ ] Connection remains stable (no disconnects)
- [ ] Ping messages sent every 30 seconds (check console)
- [ ] No reconnection attempts

### Reconnection Test
- [ ] Stop backend server (Ctrl+C)
- [ ] Yellow banner appears: "Backend Server Not Running"
- [ ] Status shows "○ Offline"
- [ ] Reconnection attempts start (1/10, 2/10, etc.)
- [ ] Restart backend server
- [ ] Connection restores automatically
- [ ] Green "● Online" appears
- [ ] Yellow banner disappears

---

## 7. Message Handling Tests

### Send Message
- [ ] Select source node from dropdown
- [ ] Select target node from dropdown
- [ ] Enter message text
- [ ] Click "Send Message" button
- [ ] Message appears in logs
- [ ] Message count increments

### Schedule Message
- [ ] Switch to "Schedule" tab
- [ ] Select source and target nodes
- [ ] Enter message text
- [ ] Set schedule time (e.g., 1000ms)
- [ ] Click "Schedule Message" button
- [ ] Message appears in scheduled list
- [ ] Message is sent at scheduled time during simulation

---

## 8. Event Detection Tests

### Deadlock Detection
- [ ] Create circular connections (A→B→C→A)
- [ ] Start simulation
- [ ] Deadlock events appear in logs
- [ ] Events marked as "CRITICAL" (red)

### Queue Overflow
- [ ] Create queue node with small capacity
- [ ] Send many messages to queue
- [ ] Queue overflow warning appears
- [ ] Event marked as "WARNING" (yellow)

### Process Blocking
- [ ] Start simulation with multiple processes
- [ ] Blocking events appear
- [ ] Wait times are displayed
- [ ] Events marked appropriately

---

## 9. Stats and Charts Tests

### Stats Panel
- [ ] Click "Stats" button in header
- [ ] Right sidebar opens
- [ ] Node count displays correctly
- [ ] Connection count displays correctly
- [ ] Message count displays correctly
- [ ] Event count displays correctly

### Charts Panel
- [ ] Click "Charts" button in header
- [ ] Charts panel opens
- [ ] Charts display data (if implemented)
- [ ] Charts update during simulation

### Recent Events
- [ ] Recent events section shows last 5 events
- [ ] Events are color-coded by severity
- [ ] Event details are readable
- [ ] Events update in real-time

---

## 10. Logs Panel Tests

### Opening Logs
- [ ] Click "Logs" button in header
- [ ] Logs panel slides in from right
- [ ] Connection status indicator visible
- [ ] Send/Schedule tabs visible

### Log Display
- [ ] Events appear in chronological order
- [ ] Events are color-coded by severity
- [ ] Event details include timestamp, node ID, message
- [ ] Auto-scrolls to latest event

### Scheduled Messages List
- [ ] Click scheduled messages counter (📋 X)
- [ ] List of scheduled messages appears
- [ ] Shows source → target
- [ ] Shows schedule time
- [ ] Shows "✓ Sent" when processed

---

## 11. Export/Import Tests

### Export
- [ ] Click "Export/Import" button
- [ ] Export panel opens
- [ ] Click "Export" button
- [ ] JSON file downloads
- [ ] File contains nodes, connections, messages

### Import
- [ ] Click "Import" button
- [ ] Select previously exported file
- [ ] Graph loads from file
- [ ] All nodes appear correctly
- [ ] All connections restored

---

## 12. Clear All Tests

### Clear Functionality
- [ ] Click "Clear All" button
- [ ] Confirmation dialog appears
- [ ] Click "OK"
- [ ] All nodes removed
- [ ] All connections removed
- [ ] All messages cleared
- [ ] Canvas is empty

---

## 13. Performance Tests

### Long Running Simulation
- [ ] Start simulation
- [ ] Let run for 5 minutes
- [ ] No memory leaks (check browser task manager)
- [ ] No performance degradation
- [ ] UI remains responsive

### Many Nodes
- [ ] Add 20+ nodes
- [ ] Create multiple connections
- [ ] Start simulation
- [ ] Performance remains acceptable
- [ ] No lag in UI

---

## 14. Browser Console Tests

### No Errors
- [ ] Open browser DevTools (F12)
- [ ] Check Console tab
- [ ] No red error messages
- [ ] Only expected warnings (if any)

### Network Tab
- [ ] Check Network tab
- [ ] WebSocket connection shows "101 Switching Protocols"
- [ ] WebSocket status: "Connected"
- [ ] Ping/pong messages visible

---

## 15. Cross-Browser Tests (Optional)

### Chrome
- [ ] All features work
- [ ] No visual issues
- [ ] Performance good

### Firefox
- [ ] All features work
- [ ] No visual issues
- [ ] Performance good

### Edge
- [ ] All features work
- [ ] No visual issues
- [ ] Performance good

---

## Issues Found

| Issue # | Description | Severity | Status |
|---------|-------------|----------|--------|
| 1       |             |          |        |
| 2       |             |          |        |
| 3       |             |          |        |

---

## Test Summary

**Total Tests:** _____ / _____
**Passed:** _____
**Failed:** _____
**Blocked:** _____

**Overall Status:** ☐ PASS ☐ FAIL ☐ NEEDS REVIEW

**Notes:**
_____________________________________________
_____________________________________________
_____________________________________________

**Tester Signature:** _______________
**Date:** _______________
