// Run: cd backend && node src/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./src/models/User');
const PanelData= require('./src/models/PanelData');
const Alert    = require('./src/models/Alert');

const PANELS = ['PANEL-A1','PANEL-A2','PANEL-A3','PANEL-A4',
                'PANEL-B1','PANEL-B2','PANEL-B3','PANEL-B4',
                'PANEL-C1','PANEL-C2','PANEL-C3','PANEL-C4'];

function sf(hour) {
  if (hour < 6 || hour > 20) return 0;
  return Math.exp(-Math.pow(hour - 13, 2) / 18);
}
function j(v, p = 0.08) { return v + (Math.random() - 0.5) * 2 * v * p; }

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected');

  await User.deleteMany({});
  await PanelData.deleteMany({});
  await Alert.deleteMany({});
  console.log('Cleared');

  const hash = await bcrypt.hash('demo1234', 10);
  const user = await User.create({
    name: 'Demo User',
    email: 'demo@solar.com',
    passwordHash: hash,
    role: 'owner',
    sites: [
      { siteName: 'Sunset Apartments', location: 'Los Angeles, CA', panelCount: 12, installCost: 18000, systemCapacity_kW: 10, gridRate: 0.25 },
      { siteName: 'Downtown Office',   location: 'San Francisco, CA', panelCount: 12, installCost: 35000, systemCapacity_kW: 20, gridRate: 0.28 },
    ],
  });

  const siteId = user.sites[0]._id;
  console.log(`Created user: demo@solar.com / demo1234`);
  console.log(`Site ID: ${siteId}`);

  // 7 days × 24 hours × 12 panels of history
  const readings = [];
  const now = Date.now();
  for (let d = 6; d >= 0; d--) {
    for (let h = 0; h < 24; h++) {
      const ts = new Date(now - d * 86400000 - (23 - h) * 3600000);
      const factor = sf(h);
      for (const panelId of PANELS) {
        const fault    = panelId === 'PANEL-B2' && Math.random() < 0.05;
        const degraded = panelId === 'PANEL-C1' && Math.random() < 0.08;
        const power    = fault ? 0 : j(factor * 0.4) * (degraded ? 0.55 : 1);
        readings.push({
          siteId,
          panelId,
          timestamp:        ts,
          power_kW:         +Math.max(0, power).toFixed(3),
          energy_kWh:       +Math.max(0, power / 60).toFixed(4),
          voltage_V:        fault ? 0 : +j(380, 0.04).toFixed(1),
          temperature_C:    +j(fault ? 93 : 25 + factor * 30, 0.05).toFixed(1),
          efficiency_pct:   fault ? 0 : degraded ? +j(55, 0.1).toFixed(1) : +j(89, 0.05).toFixed(1),
          batteryLevel_pct: +j(60 + factor * 28, 0.08).toFixed(1),
          batteryCharging:  factor > 0.05,
          status:           fault ? 'fault' : degraded ? 'degraded' : 'normal',
        });
      }
    }
  }

  for (let i = 0; i < readings.length; i += 500)
    await PanelData.insertMany(readings.slice(i, i + 500));
  console.log(`Inserted ${readings.length} panel readings`);

  await Alert.insertMany([
    { siteId, panelId: 'PANEL-B2', type: 'fault',           severity: 'critical', message: 'PANEL-B2: zero output during daytime',        isRead: false, isResolved: false, createdAt: new Date(now - 2 * 3600000) },
    { siteId, panelId: 'PANEL-C1', type: 'underperformance',severity: 'medium',   message: 'PANEL-C1: efficiency 58% (threshold 70%)',    isRead: false, isResolved: false, createdAt: new Date(now - 4 * 3600000) },
    { siteId, panelId: 'PANEL-A3', type: 'overheat',         severity: 'high',     message: 'PANEL-A3: temperature 83°C (threshold 80°C)', isRead: true,  isResolved: false, createdAt: new Date(now - 6 * 3600000) },
  ]);
  console.log('Seeded 3 sample alerts');
  console.log('\n✅ Done! Start with: cd backend && npm run dev');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
