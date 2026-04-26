const mongoose = require('mongoose');
const Alert = require('../models/Alert');

exports.getAlerts = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const site = req.user.sites.id(siteId);
    if (!site) return res.status(403).json({ error: 'Site not found' });

    const { severity, isResolved = 'false', limit = 50 } = req.query;
    const query = { siteId, isResolved: isResolved === 'true' };
    if (severity) query.severity = severity;

    const [alerts, total, unreadCount] = await Promise.all([
      Alert.find(query).sort({ createdAt: -1 }).limit(+limit),
      Alert.countDocuments(query),
      Alert.countDocuments({ siteId, isRead: false, isResolved: false }),
    ]);

    res.json({ success: true, alerts, total, unreadCount });
  } catch (err) { next(err); }
};

exports.getSummary = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const site = req.user.sites.id(siteId);
    if (!site) return res.status(403).json({ error: 'Site not found' });

    const agg = await Alert.aggregate([
      { $match: { siteId: new mongoose.Types.ObjectId(siteId), isResolved: false } },
      { $group: {
          _id: '$severity',
          count: { $sum: 1 },
          unread: { $sum: { $cond: ['$isRead', 0, 1] } },
        },
      },
    ]);

    const summary = { critical: 0, high: 0, medium: 0, low: 0, total: 0, totalUnread: 0 };
    agg.forEach(({ _id, count, unread }) => {
      summary[_id] = count;
      summary.total += count;
      summary.totalUnread += unread;
    });

    res.json({ success: true, summary });
  } catch (err) { next(err); }
};

exports.markRead = async (req, res, next) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.alertId, { isRead: true }, { new: true });
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json({ success: true, alert });
  } catch (err) { next(err); }
};

exports.markAllRead = async (req, res, next) => {
  try {
    const { siteId } = req.params;
    const result = await Alert.updateMany({ siteId, isRead: false }, { isRead: true });
    res.json({ success: true, modified: result.modifiedCount });
  } catch (err) { next(err); }
};

exports.resolveAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.alertId,
      { isResolved: true, isRead: true, resolvedAt: new Date() },
      { new: true }
    );
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json({ success: true, alert });
  } catch (err) { next(err); }
};

exports.deleteAlert = async (req, res, next) => {
  try {
    await Alert.findByIdAndDelete(req.params.alertId);
    res.json({ success: true });
  } catch (err) { next(err); }
};
