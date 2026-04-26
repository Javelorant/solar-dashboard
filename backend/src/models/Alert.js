const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  siteId:   { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  panelId:  { type: String, required: true },
  type:     { type: String, enum: ['underperformance', 'overheat', 'battery_low', 'fault', 'voltage_anomaly'], required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
  message:  { type: String, required: true },
  details:  { type: mongoose.Schema.Types.Mixed },
  isRead:   { type: Boolean, default: false },
  isResolved: { type: Boolean, default: false },
  resolvedAt: { type: Date },
}, { timestamps: true });

alertSchema.index({ siteId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
