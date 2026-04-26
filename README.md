# ☀️ SolarWatch Pro — Solar Monitoring MVP

Real-time solar panel monitoring with mock AI predictions, fault detection, and financial ROI tracking.

## Quick Start (3 steps)

### 1. Install
```bash
cd backend  && npm install
cd ../frontend && npm install
```

### 2. Seed the database
```bash
cd backend
node seed.js
# Creates: demo@solar.com / demo1234
```

### 3. Run
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm start
```

Open http://localhost:3000 → login with demo@solar.com / demo1234

---

## What's included

- **Auth** — JWT login/register, protected routes
- **Live simulation** — Panel data generated every 60s, pushed via Socket.io
- **Alerts** — Auto-detected faults/overheat/battery_low, real-time drawer
- **Financial** — Daily savings, ROI progress bar, monthly trend chart
- **AI Insights** — Mock 24h forecast + anomaly detection (swap in AWS Bedrock Nova later)
- **Demo button** — "Inject Fault" instantly triggers PANEL-B2 fault for demo presentations

## AWS Nova (when ready)
Edit `backend/src/services/novaService.js` → replace `getMockPredictions()` with the real Bedrock call shown in `cloud/aws/novaIntegration.js`.

## Folder structure
```
backend/src/
  config/       db.js, awsConfig.js
  models/       User, PanelData, Alert
  controllers/  auth, dashboard, alert
  routes/       authRoutes, dashboardRoutes, alertRoutes
  services/     simulationService, novaService
  middleware/   authMiddleware, errorMiddleware
  utils/        calculateSavings, formatData
  server.js

frontend/src/
  context/      AuthContext
  services/     authService, dashboardService
  utils/        calculations
  pages/        Login, Signup, Home
  components/   Navbar, Dashboard, PanelCard, AlertModal, PredictionCard, LoginForm
```
