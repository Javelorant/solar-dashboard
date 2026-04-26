const mongoose = require('mongoose');

const panelDataSchema = new mongoose.Schema({
  siteId:            { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  panelId:           { type: String, required: true },
  timestamp:         { type: Date, default: Date.now },
  power_kW:          { type: Number, default: 0 },
  energy_kWh:        { type: Number, default: 0 },
  voltage_V:         { type: Number, default: 0 },
  temperature_C:     { type: Number, default: 25 },
  efficiency_pct:    { type: Number, default: 0 },
  batteryLevel_pct:  { type: Number, default: 0 },
  batteryCharging:   { type: Boolean, default: true },
  status:            { type: String, enum: ['normal', 'degraded', 'fault', 'offline'], default: 'normal' },
});

panelDataSchema.index({ siteId: 1, timestamp: -1 });
panelDataSchema.index({ siteId: 1, panelId: 1, timestamp: -1 });

module.exports = mongoose.model('PanelData', panelDataSchema);
