import React, { useState } from 'react';
import { statusCfg, fmtKW, fmtPct, fmtTemp } from '../utils/calculations';

function Bar({ value, max = 100, color }) {
  return (
    <div className="w-full bg-gray-700 rounded-full h-1.5 mt-1">
      <div className={`${color} h-1.5 rounded-full`} style={{ width: `${Math.min(100, (value/max)*100)}%` }} />
    </div>
  );
}

export default function PanelCard({ panel }) {
  const [open, setOpen] = useState(false);
  const cfg = statusCfg[panel.status] || statusCfg.normal;

  return (
    <button onClick={() => setOpen(!open)}
      className={`bg-gray-900 border rounded-xl p-4 text-left w-full transition-all hover:scale-[1.01] ${cfg.badge.includes('red') ? 'border-red-500/30' : cfg.badge.includes('yellow') ? 'border-yellow-500/30' : 'border-gray-800'}`}>

      <div className="flex items-center justify-between mb-2">
        <span className="text-white font-mono text-sm font-semibold">{panel.panelId}</span>
        <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot} ${panel.status === 'fault' ? 'animate-pulse' : ''}`} />
      </div>

      <span className={`text-xs px-2 py-0.5 rounded-full border ${cfg.badge} mb-3 inline-block`}>{cfg.label}</span>

      <div className="space-y-2 text-xs">
        <div>
          <div className="flex justify-between text-gray-500 mb-0.5"><span>Power</span><span className="text-white">{fmtKW(panel.power_kW)}</span></div>
          <Bar value={panel.power_kW} max={0.5} color="bg-amber-400" />
        </div>
        <div>
          <div className="flex justify-between text-gray-500 mb-0.5"><span>Efficiency</span><span className="text-white">{fmtPct(panel.efficiency_pct)}</span></div>
          <Bar value={panel.efficiency_pct} max={100} color={panel.efficiency_pct >= 80 ? 'bg-green-400' : panel.efficiency_pct >= 55 ? 'bg-yellow-400' : 'bg-red-400'} />
        </div>
      </div>

      {open && (
        <div className="mt-3 pt-3 border-t border-gray-700 grid grid-cols-2 gap-2 text-xs fade-in">
          <div><span className="text-gray-500">Temp</span><div className={`font-medium ${panel.temperature_C > 80 ? 'text-red-400' : 'text-white'}`}>{fmtTemp(panel.temperature_C)}</div></div>
          <div><span className="text-gray-500">Voltage</span><div className="text-white font-medium">{(panel.voltage_V||0).toFixed(1)}V</div></div>
          <div><span className="text-gray-500">Battery</span><div className={`font-medium ${panel.batteryLevel_pct < 20 ? 'text-red-400' : 'text-white'}`}>{fmtPct(panel.batteryLevel_pct)}</div></div>
          <div><span className="text-gray-500">Charging</span><div className={`font-medium ${panel.batteryCharging ? 'text-green-400' : 'text-gray-400'}`}>{panel.batteryCharging ? '⚡ Yes' : '— No'}</div></div>
        </div>
      )}
      <p className="text-gray-600 text-xs mt-2">{open ? '▲' : '▼'} details</p>
    </button>
  );
}
