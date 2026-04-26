const mongoose = require('mongoose');
const PanelData = require('../models/PanelData');
const Alert     = require('../models/Alert');
const { calculateSavings, calculateROI, calculateProjections } = require('../utils/calculateSavings');
const { formatTimeSeriesData } = require('../utils/formatData');
const { getPredictions }       = require('../services/novaService');

function rangeToDate(range) {
  const now = new Date();
  const map = { '24h': 1, '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  const days = map[range] || 7;
  return new Date(now - days * 86400000);
}

// GET /api/dashboard/:siteId/current
exports.getCurrent = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const site = req.user.sites.id(siteId);
    if (!site) return res.status(403).json({ error: 'Site not found' });

    // Latest reading per panel via aggregation
    const panels = await PanelData.aggregate([
      { $match: { siteId: new mongoose.Types.ObjectId(siteId) } },
      { $sort:  { timestamp: -1 } },
      { $group: { _id: '$panelId', doc: { $first: '$$ROOT' } } },
      { $replaceRoot: { newRoot: '$doc' } },
      { $sort: { panelId: 1 } },
    ]);

    const totalPower     = panels.reduce((s, p) => s + (p.power_kW || 0), 0);
    const avgEfficiency  = panels.reduce((s, p) => s + (p.efficiency_pct || 0), 0) / (panels.length || 1);
    const avgBattery     = panels.reduce((s, p) => s + (p.batteryLevel_pct || 0), 0) / (panels.length || 1);
    const faultCount     = panels.filter(p => p.status === 'fault').length;
    const degradedCount  = panels.filter(p => p.status === 'degraded').length;
    const unreadAlerts   = await Alert.countDocuments({ siteId, isRead: false, isResolved: false });

    res.json({
      success: true,
      siteId,
      siteName: site.siteName,
      timestamp: new Date().toISOString(),
      summary: {
        totalPower_kW:      +totalPower.toFixed(2),
        avgEfficiency_pct:  +avgEfficiency.toFixed(1),
        avgBatteryLevel_pct: +avgBattery.toFixed(1),
        panelCount: panels.length,
        faultCount,
        degradedCount,
        normalCount: panels.length - faultCount - degradedCount,
        unreadAlerts,
        systemStatus: faultCount > 0 ? 'fault' : degradedCount > 0 ? 'degraded' : 'normal',
      },
      panels,
    });
  } catch (err) { next(err); }
};

// GET /api/dashboard/:siteId/history?range=7d
exports.getHistory = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const { range = '7d' } = req.query;
    const site = req.user.sites.id(siteId);
    if (!site) return res.status(403).json({ error: 'Site not found' });

    const since = rangeToDate(range);
    const raw = await PanelData.aggregate([
      { $match: { siteId: new mongoose.Types.ObjectId(siteId), timestamp: { $gte: since } } },
      { $group: {
          _id: {
            year: { $year: '$timestamp' }, month: { $month: '$timestamp' },
            day: { $dayOfMonth: '$timestamp' }, hour: { $hour: '$timestamp' },
          },
          avgPower_kW:   { $avg: '$power_kW' },
          totalEnergy_kWh: { $sum: '$energy_kWh' },
          avgEfficiency: { $avg: '$efficiency_pct' },
          avgTemp_C:     { $avg: '$temperature_C' },
          avgBattery:    { $avg: '$batteryLevel_pct' },
          timestamp:     { $first: '$timestamp' },
        },
      },
      { $sort: { timestamp: 1 } },
    ]);

    res.json({ success: true, range, history: formatTimeSeriesData(raw) });
  } catch (err) { next(err); }
};

// GET /api/dashboard/:siteId/financial
exports.getFinancials = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const site = req.user.sites.id(siteId);
    if (!site) return res.status(403).json({ error: 'Site not found' });

    const gridRate   = site.gridRate || 0.13;
    const installCost = site.installCost || 15000;

    const todayStart  = new Date(); todayStart.setHours(0,0,0,0);
    const monthStart  = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);

    const [todayReadings, monthReadings, allTime] = await Promise.all([
      PanelData.find({ siteId, timestamp: { $gte: todayStart } }),
      PanelData.find({ siteId, timestamp: { $gte: monthStart } }),
      PanelData.aggregate([
        { $match: { siteId: new mongoose.Types.ObjectId(siteId) } },
        { $group: { _id: null, totalEnergy: { $sum: '$energy_kWh' } } },
      ]),
    ]);

    const totalEnergyEver = allTime[0]?.totalEnergy || 0;
    const today   = calculateSavings(todayReadings, gridRate);
    const month   = calculateSavings(monthReadings, gridRate);
    const roi     = calculateROI(totalEnergyEver * gridRate, installCost);
    const proj    = calculateProjections(today.savings, month.savings);

    // Monthly trend - last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const trend = await PanelData.aggregate([
      { $match: { siteId: new mongoose.Types.ObjectId(siteId), timestamp: { $gte: sixMonthsAgo } } },
      { $group: {
          _id: { year: { $year: '$timestamp' }, month: { $month: '$timestamp' } },
          totalEnergy: { $sum: '$energy_kWh' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthlyTrend = trend.map(t => ({
      month: new Date(t._id.year, t._id.month - 1).toLocaleString('en-US', { month: 'short', year: '2-digit' }),
      energy_kWh: +t.totalEnergy.toFixed(2),
      savings: +(t.totalEnergy * gridRate).toFixed(2),
    }));

    res.json({ success: true, gridRate, installCost, today, month, roi, projections: proj, monthlyTrend });
  } catch (err) { next(err); }
};

// GET /api/dashboard/:siteId/predictions
exports.getPredictions = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const site = req.user.sites.id(siteId);
    if (!site) return res.status(403).json({ error: 'Site not found' });

    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
    const recent = await PanelData.find({ siteId, timestamp: { $gte: sevenDaysAgo } }).limit(500);
    const predictions = await getPredictions(recent, site);
    res.json({ success: true, ...predictions });
  } catch (err) { next(err); }
};

// POST /api/dashboard/:siteId/inject-fault  (dev only demo button)
exports.injectFault = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const { panelId = 'PANEL-B2' } = req.body;
    const site = req.user.sites.id(siteId);
    if (!site) return res.status(403).json({ error: 'Site not found' });

    await PanelData.create({
      siteId, panelId, power_kW: 0, energy_kWh: 0, voltage_V: 0,
      temperature_C: 96, efficiency_pct: 0, batteryLevel_pct: 12, status: 'fault',
    });

    const io = req.app.get('io');
    if (io) io.to(siteId).emit('panel_fault', { panelId, status: 'fault' });

    res.json({ success: true, message: `Fault injected for ${panelId}` });
  } catch (err) { next(err); }
};
