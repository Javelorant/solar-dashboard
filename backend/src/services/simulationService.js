const PanelData = require('../models/PanelData');
const Alert    = require('../models/Alert');
const User     = require('../models/User');

// Solar power curve: 0 at night, peaks at 1 PM
function solarFactor(hour) {
  if (hour < 6 || hour > 20) return 0;
  return Math.exp(-Math.pow(hour - 13, 2) / 18);
}

function jitter(val, pct = 0.08) {
  return val + (Math.random() - 0.5) * 2 * val * pct;
}

function makePanelIds(count) {
  const rows = ['A', 'B', 'C', 'D'];
  return Array.from({ length: count }, (_, i) => `PANEL-${rows[Math.floor(i / 4)]}${(i % 4) + 1}`);
}

function generateReading(panelId, siteId) {
  const now  = new Date();
  const hour = now.getHours();
  const sf   = solarFactor(hour);

  const isFault    = Math.random() < 0.04;
  const isDegraded = !isFault && Math.random() < 0.06;

  let power = isFault ? 0 : jitter(sf * 0.4);
  if (isDegraded) power *= 0.55;

  const status = isFault ? 'fault' : isDegraded ? 'degraded' : 'normal';
  const eff    = isFault ? 0 : isDegraded ? jitter(55, 0.1) : jitter(89, 0.05);
  const temp   = isFault ? jitter(94, 0.03) : jitter(25 + sf * 32, 0.05);
  const batt   = jitter(60 + sf * 28, 0.08);
  const intervalHours = (parseInt(process.env.SIM_INTERVAL_MS) || 60000) / 3600000;

  return {
    siteId,
    panelId,
    timestamp:        now,
    power_kW:         +Math.max(0, power).toFixed(3),
    energy_kWh:       +Math.max(0, power * intervalHours).toFixed(4),
    voltage_V:        isFault ? 0 : +jitter(380, 0.04).toFixed(1),
    temperature_C:    +temp.toFixed(1),
    efficiency_pct:   +Math.min(100, Math.max(0, eff)).toFixed(1),
    batteryLevel_pct: +Math.min(100, Math.max(0, batt)).toFixed(1),
    batteryCharging:  sf > 0.05,
    status,
  };
}

// Build alert doc if a reading breaks a rule
function checkAlerts(reading) {
  const rules = [
    { cond: r => r.status === 'fault' && new Date().getHours() >= 7 && new Date().getHours() <= 19,
      type: 'fault', severity: 'critical', msg: r => `Panel ${r.panelId}: zero output during daytime` },
    { cond: r => r.efficiency_pct > 0 && r.efficiency_pct < 60,
      type: 'underperformance', severity: 'high', msg: r => `Panel ${r.panelId}: efficiency ${r.efficiency_pct}% (threshold 60%)` },
    { cond: r => r.efficiency_pct >= 60 && r.efficiency_pct < 75,
      type: 'underperformance', severity: 'medium', msg: r => `Panel ${r.panelId}: efficiency ${r.efficiency_pct}% (threshold 75%)` },
    { cond: r => r.temperature_C > 85,
      type: 'overheat', severity: r.temperature_C > 92 ? 'critical' : 'high', msg: r => `Panel ${r.panelId}: temperature ${r.temperature_C}°C` },
    { cond: r => r.batteryLevel_pct < 20,
      type: 'battery_low', severity: r.batteryLevel_pct < 10 ? 'high' : 'medium', msg: r => `Panel ${r.panelId}: battery ${r.batteryLevel_pct}%` },
  ];

  const alerts = [];
  for (const rule of rules) {
    if (rule.cond(reading)) {
      alerts.push({
        siteId:   reading.siteId,
        panelId:  reading.panelId,
        type:     rule.type,
        severity: typeof rule.severity === 'function' ? rule.severity(reading) : rule.severity,
        message:  rule.msg(reading),
        details:  { power: reading.power_kW, efficiency: reading.efficiency_pct, temp: reading.temperature_C },
      });
    }
  }
  return alerts;
}

// Dedup map: don't re-fire same alert within 1 hour
const recentAlerts = new Map();
function shouldFire(key) {
  const last = recentAlerts.get(key);
  if (last && Date.now() - last < 3600000) return false;
  recentAlerts.set(key, Date.now());
  return true;
}

async function runCycle(io) {
  try {
    const users = await User.find({});
    for (const user of users) {
      for (const site of user.sites) {
        const panelIds = makePanelIds(site.panelCount || 12);
        const readings = panelIds.map(id => generateReading(id, site._id));

        await PanelData.insertMany(readings, { ordered: false });

        const newAlerts = [];
        for (const r of readings) {
          for (const alertData of checkAlerts(r)) {
            const key = `${site._id}-${r.panelId}-${alertData.type}`;
            if (shouldFire(key)) {
              const saved = await Alert.create(alertData);
              newAlerts.push(saved);
            }
          }
        }

        if (io) {
          const totalPower = readings.reduce((s, r) => s + r.power_kW, 0);
          io.to(site._id.toString()).emit('panel_update', {
            siteId: site._id,
            timestamp: new Date().toISOString(),
            totalPower_kW: +totalPower.toFixed(2),
            faultCount: readings.filter(r => r.status === 'fault').length,
            panels: readings.map(r => ({ panelId: r.panelId, power_kW: r.power_kW, status: r.status, efficiency_pct: r.efficiency_pct })),
          });
          for (const alert of newAlerts) {
            io.to(site._id.toString()).emit('new_alert', { alert });
          }
        }
      }
    }
  } catch (err) {
    console.error('Simulation error:', err.message);
  }
}

function startSimulation(io) {
  const interval = parseInt(process.env.SIM_INTERVAL_MS) || 60000;
  setTimeout(() => runCycle(io), 2000); // first run after 2s
  setInterval(() => runCycle(io), interval);
  console.log(`Simulation running every ${interval / 1000}s`);
}

module.exports = { startSimulation, generateReading };
