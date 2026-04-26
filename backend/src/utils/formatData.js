function formatTimeSeriesData(data) {
  return data.map(point => ({
    timestamp: point.timestamp,
    label: new Date(point.timestamp).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', hour12: true,
    }),
    power_kW:         +(point.avgPower_kW    || point.power_kW    || 0).toFixed(2),
    energy_kWh:       +(point.totalEnergy_kWh|| point.energy_kWh  || 0).toFixed(3),
    efficiency_pct:   +(point.avgEfficiency  || point.efficiency_pct || 0).toFixed(1),
    temperature_C:    +(point.avgTemp_C      || point.temperature_C  || 0).toFixed(1),
    batteryLevel_pct: +(point.avgBattery     || point.batteryLevel_pct || 0).toFixed(1),
  }));
}

module.exports = { formatTimeSeriesData };
