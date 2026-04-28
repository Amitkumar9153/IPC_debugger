# IPC Debugger - Quick Start Guide

## 🚀 Start in 3 Steps

### Step 1: Start Backend
```bash
cd backend
python main.py
```
**Wait for:** `Uvicorn running on http://0.0.0.0:8000`

---

### Step 2: Start Frontend (New Terminal)
```bash
npm run dev
```
**Wait for:** `✓ Ready in XXXms`

---

### Step 3: Open Browser
```
http://localhost:3000
```

---

## ✅ What You Should See

### Connection Status
- **Green badge:** "● Online" in left sidebar
- **No yellow banner** at top of page
- **Message:** "Connected to simulation backend"

### Canvas
- **Clean grid lines** (NOT blue dots)
- **4 demo nodes** loaded automatically:
  - 2 Process nodes (blue)
  - 1 Queue node (purple)
  - 1 Memory node (cyan)
- **Connections** between nodes

### Controls (Left Sidebar)
- **Add Nodes:** Process, Queue, Memory buttons
- **Messages:** Send/Schedule tabs
- **Simulation:** Start/Pause buttons
- **Graph Info:** Node/connection counts

---

## 🎮 Try These Features

### 1. Start Simulation
1. Click **"Start"** button
2. Watch for:
   - ✅ Button changes to "Pause"
   - ✅ **Red "Stop" button appears**
   - ✅ Time counter starts (t=100ms, t=200ms...)
   - ✅ Events appear in logs
   - ✅ Animated packets flow between nodes

### 2. Stop Simulation
1. Click **red "Stop"** button
2. Watch for:
   - ✅ Simulation stops completely
   - ✅ Stop button disappears
   - ✅ Button changes back to "Start"

### 3. Add Nodes
1. Click **"Process"** button
2. New process node appears
3. Drag it around the canvas
4. Try adding Queue and Memory nodes too

### 4. Create Connections
1. Drag from one node's edge
2. Drop on another node
3. Connection line appears

### 5. Send Messages
1. Select source node
2. Select target node
3. Type message text
4. Click **"Send Message"**
5. Message appears in logs

---

## 🔍 Visual Checklist

### ✅ Canvas Background
- [ ] Grid lines visible (subtle gray)
- [ ] NO blue dots
- [ ] Dark background (#0f172a)
- [ ] Professional appearance

### ✅ Connection Status
- [ ] Green "● Online" badge
- [ ] No yellow warning banner
- [ ] Connection message visible

### ✅ Simulation Controls
- [ ] Start button visible
- [ ] When running: Pause + Stop buttons
- [ ] Status updates correctly

### ✅ Browser Console (F12)
- [ ] No red errors
- [ ] No React warnings
- [ ] WebSocket shows "Connected"

---

## 🧪 Quick Test

Run automated tests:
```bash
node tests/automated-test.js
```

**Expected:** `🎉 ALL TESTS PASSED! 🎉`

---

## ❌ Troubleshooting

### Backend Won't Start
```bash
# Check Python version
python --version

# Install dependencies
cd backend
pip install -r requirements.txt

# Try again
python main.py
```

### Frontend Won't Start
```bash
# Install dependencies
npm install

# Try again
npm run dev
```

### Connection Shows Offline
1. Check backend is running: http://localhost:8000/health
2. Should return: `{"status":"ok","service":"IPC Debugger Backend"}`
3. If not, restart backend
4. Frontend will auto-reconnect

### Blue Dots Still Visible
1. Hard refresh: **Ctrl + Shift + R**
2. Clear cache
3. Restart frontend server

---

## 📱 URLs

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:8000
- **Health Check:** http://localhost:8000/health
- **API Docs:** http://localhost:8000/docs (if enabled)

---

## 🎯 Success Indicators

You'll know everything is working when:

1. ✅ Both servers running without errors
2. ✅ Green "● Online" badge visible
3. ✅ No blue dots on canvas
4. ✅ Demo graph loads automatically
5. ✅ Simulation starts and runs smoothly
6. ✅ Stop button appears and works
7. ✅ No errors in browser console

---

## 📚 More Information

- **Full Test Report:** `TEST_REPORT.md`
- **Manual Testing:** `tests/manual-test-checklist.md`
- **Technical Fixes:** `FIXES_APPLIED.md`
- **Complete Summary:** `FINAL_SUMMARY.md`

---

## 🎉 You're Ready!

If you see:
- ✅ Green "● Online"
- ✅ Clean grid lines (no dots)
- ✅ Demo graph loaded
- ✅ No console errors

**Then you're all set! Start exploring the IPC Debugger!**

---

**Need Help?** Check the troubleshooting section above or review the test reports.
