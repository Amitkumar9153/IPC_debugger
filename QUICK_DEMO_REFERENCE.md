# IPC Debugger - Quick Demo Reference Card

## 🚀 Start Demo (30 seconds)
```bash
# Terminal 1
cd backend && python main.py

# Terminal 2  
npm run dev

# Browser
http://localhost:3000
```

---

## 🎯 5-Minute Demo Script

### 1. Introduction (30s)
"IPC Debugger visualizes inter-process communication issues in real-time."
- Show main interface
- Point out canvas, sidebar, controls

### 2. Deadlock Demo (1min)
- Click **"📚 Demo Scenarios"**
- Select **"Deadlock Scenario"**
- Click **"Start"**
- Click **"Charts"**
- Show red critical events

### 3. Real-Time Visualization (1min)
- Point to **Real-Time Event Tracking** graph
- Show **Events by Type** chart
- Highlight **Deadlock Alert** banner
- Explain color coding

### 4. Queue Overflow (1min)
- Click **"Stop"**
- Load **"Queue Overflow"**
- Click **"Start"**
- Show yellow warnings
- Explain capacity issues

### 5. Complex System (1.5min)
- Load **"Complex System"**
- Click **"Start"**
- Show multiple issues simultaneously
- Demonstrate all charts updating
- Show logs panel

---

## 📚 Demo Scenarios

| Scenario | Icon | Color | Issue Type | Severity |
|----------|------|-------|------------|----------|
| Deadlock | 🔒 | Red | Circular dependency | Critical |
| Starvation | ⏰ | Orange | Priority issues | High |
| Queue Overflow | 📊 | Yellow | Capacity exceeded | Medium |
| Resource Blocking | ⚠️ | Purple | Contention | Medium |
| Complex System | ⚡ | Cyan | Multiple issues | Expert |

---

## 📊 Key Features to Show

### Must Show
1. ✅ One-click scenario loading
2. ✅ Real-time event graph
3. ✅ Deadlock detection (red alerts)
4. ✅ Color-coded severity
5. ✅ Stop button functionality

### Nice to Show
6. ✅ Wait time analysis
7. ✅ Blocked resources chart
8. ✅ Logs panel
9. ✅ Animated packets
10. ✅ Connection status

---

## 🎨 Visual Indicators

### Connection
- 🟢 **● Online** = Connected
- 🔴 **○ Offline** = Disconnected

### Severity
- 🔴 **Red** = Critical (deadlock)
- 🟠 **Orange** = Error (starvation)
- 🟡 **Yellow** = Warning (blocking/overflow)

### Nodes
- 🔵 **Blue** = Process
- 🟣 **Purple** = Queue
- 🔷 **Cyan** = Memory

---

## ⚡ Quick Actions

| Action | Button | Location |
|--------|--------|----------|
| Load Demo | 📚 Demo Scenarios | Header |
| Start Sim | ▶️ Start | Left Sidebar |
| Stop Sim | ⏹️ Stop (red) | Left Sidebar |
| Show Charts | Charts | Header |
| Show Logs | Logs | Header |
| Show Stats | Stats | Header |

---

## 🎯 Key Talking Points

### Deadlock
"The system detects circular dependencies where processes wait for each other indefinitely."

### Starvation
"Low-priority processes can wait too long when high-priority processes dominate resources."

### Queue Overflow
"When producers send messages faster than consumers can process them, queues overflow."

### Blocking
"Multiple processes competing for the same resource causes blocking and delays."

### Real-Time
"All charts and graphs update in real-time as the simulation runs."

---

## 🔍 What to Point Out

### In Charts Panel
1. **Real-time graph** - Live line chart
2. **Event bars** - Color-coded by type
3. **Wait times** - Process delays
4. **Deadlock alert** - Red warning banner
5. **Severity grid** - Critical/Error/Warning counts

### In Logs Panel
1. **Event stream** - Chronological list
2. **Color coding** - Severity-based
3. **Timestamps** - Millisecond precision
4. **Node IDs** - Which process affected
5. **Auto-scroll** - Latest events visible

---

## ❌ Common Demo Mistakes

### Don't
- ❌ Forget to start simulation
- ❌ Skip opening Charts panel
- ❌ Talk too fast
- ❌ Ignore connection status
- ❌ Forget to stop between scenarios

### Do
- ✅ Check green connection indicator first
- ✅ Open Charts panel for every scenario
- ✅ Pause to let events accumulate
- ✅ Point out specific events
- ✅ Stop before loading new scenario

---

## 🆘 Emergency Fixes

| Problem | Solution |
|---------|----------|
| Backend offline | Restart: `python backend/main.py` |
| Charts frozen | Refresh browser (F5) |
| No events | Wait 5 seconds, check simulation running |
| Slow performance | Close other browser tabs |
| Visual glitches | Hard refresh (Ctrl+Shift+R) |

---

## 📱 URLs

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:8000
- **Health:** http://localhost:8000/health

---

## ✅ Pre-Demo Checklist

- [ ] Backend running (port 8000)
- [ ] Frontend running (port 3000)
- [ ] Browser open
- [ ] Green connection indicator
- [ ] No console errors
- [ ] Demo Scenarios button visible
- [ ] Charts panel tested
- [ ] Stop button works

---

## 🎬 Opening Lines

**Option 1 (Technical):**
"Today I'll demonstrate the IPC Debugger, a tool that visualizes and detects inter-process communication issues including deadlocks, starvation, and resource contention."

**Option 2 (Simple):**
"This tool helps you see what's happening when processes communicate, and it automatically detects problems like deadlocks."

**Option 3 (Educational):**
"Let's explore how processes communicate and what can go wrong. We'll see deadlocks, queue overflows, and more - all in real-time."

---

## 🎬 Closing Lines

**Option 1:**
"As you can see, the IPC Debugger makes it easy to visualize and understand complex inter-process communication issues."

**Option 2:**
"With one-click demos and real-time visualizations, debugging IPC problems becomes much more intuitive."

**Option 3:**
"Whether you're learning about IPC or debugging production systems, this tool provides the insights you need."

---

## 📊 Demo Metrics

**Timing:**
- Setup: 30 seconds
- Each scenario: 1 minute
- Total demo: 5 minutes
- Q&A: 5 minutes

**Engagement:**
- Visual: High (charts, graphs, animations)
- Interactive: Medium (can try scenarios)
- Technical: Adjustable (simple to advanced)

---

## 🎯 Success Indicators

You'll know the demo went well if:
- ✅ Audience sees deadlock detection
- ✅ Charts update smoothly
- ✅ Multiple scenarios shown
- ✅ Questions answered with examples
- ✅ No technical issues
- ✅ Positive reactions

---

## 💡 Pro Tips

1. **Start with Deadlock** - Most dramatic
2. **Show Charts Early** - Visual impact
3. **Let Events Accumulate** - More impressive
4. **Use Stop Button** - Shows control
5. **End with Complex** - Grand finale

---

**Print this card and keep it handy during your demo!** 📄
