import React, { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PanelCard     from './PanelCard';
import PredictionCard from './PredictionCard';
import { fmt$, fmtKW, fmtKWh, fmtPct, severityCfg, timeAgo } from '../utils/calculations';

const RANGES = ['24h','7d','30d','90d'];
const TABS   = [
  { id: 'overview',  icon: '📊', label: 'Overview' },
  { id: 'panels',    icon: '⚡', label: 'Panels' },
  { id: 'financial', icon: '💰', label: 'Financial' },
  { id: 'ai',        icon: '🤖', label: 'AI Insights' },
];

function KPI({ icon, label, value, sub, color = 'amber' }) {
  const colors = { amber: 'border-amber-500/20 text-amber-400', green: 'border-green-500/20 text-green-400', blue: 'border-blue-500/20 text-blue-400', red: 'border-red-500/20 text-red-400' };
  return (
    <div className={`bg-gray-900 border ${colors[color]} rounded-2xl p-5 fade-in`}>
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-gray-400 text-sm mt-1">{label}</div>
      {sub && <div className="text-gray-600 text-xs mt-1">{sub}</div>}
    </div>
  );
}

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-sm shadow-xl">
      <p className="text-gray-400 text-xs mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-300">{p.name}:</span>
          <span className="text-white font-medium">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard({ current, history, financials, predictions, alerts, range, onRangeChange, onMarkRead, onMarkAllRead, onResolve, onInjectFault, site }) {
  const [tab, setTab] = useState('overview');
  const summary = current?.summary || {};
  const panels  = current?.panels  || [];
  const hist    = history?.history  || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{site?.siteName || 'Solar Dashboard'}</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {site?.location} · {panels.length} panels ·{' '}
            <span className={summary.systemStatus === 'normal' ? 'text-green-400' : summary.systemStatus === 'degraded' ? 'text-yellow-400' : 'text-red-400'}>
              ● {summary.systemStatus || 'loading'}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onInjectFault}
            className="text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-400 px-3 py-2 rounded-xl transition-colors">
            🧪 Inject Fault
          </button>
          <div className="flex bg-gray-800 rounded-xl p-1">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === t.id ? 'bg-amber-500 text-white' : 'text-gray-400 hover:text-white'}`}>
                <span>{t.icon}</span>
                <span className="hidden sm:block">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── OVERVIEW ── */}
      {tab === 'overview' && (
        <div className="space-y-6 fade-in">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPI icon="⚡" label="Current Output"   value={fmtKW(summary.totalPower_kW)}          sub={`${panels.length} panels active`} color="amber" />
            <KPI icon="📈" label="Avg Efficiency"   value={fmtPct(summary.avgEfficiency_pct)}     sub="System average"                    color={summary.avgEfficiency_pct >= 80 ? 'green' : 'amber'} />
            <KPI icon="🔋" label="Battery Level"    value={fmtPct(summary.avgBatteryLevel_pct)}   sub="Average charge"                    color="blue" />
            <KPI icon="⚠️" label="Active Alerts"    value={summary.unreadAlerts || 0}              sub={`${summary.faultCount || 0} faults`} color={summary.unreadAlerts > 0 ? 'red' : 'green'} />
          </div>

          {/* Power chart */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">Power Output (kW)</h2>
              <div className="flex gap-1 bg-gray-800 rounded-xl p-1">
                {RANGES.map(r => (
                  <button key={r} onClick={() => onRangeChange(r)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${range === r ? 'bg-amber-500 text-white' : 'text-gray-400 hover:text-white'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={hist}>
                <defs>
                  <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="label" tick={{ fill:'#6b7280', fontSize:11 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill:'#6b7280', fontSize:11 }} tickLine={false} axisLine={false} unit=" kW" width={45} />
                <Tooltip content={<Tip />} />
                <Area type="monotone" dataKey="power_kW" name="Power" stroke="#f59e0b" strokeWidth={2} fill="url(#pg)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Efficiency + Battery */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">Efficiency (%)</h2>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={hist}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="label" tick={{ fill:'#6b7280', fontSize:10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[0,100]} tick={{ fill:'#6b7280', fontSize:10 }} tickLine={false} axisLine={false} unit="%" width={35} />
                  <Tooltip content={<Tip />} />
                  <Line type="monotone" dataKey="efficiency_pct" name="Efficiency" stroke="#22c55e" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">Battery Level (%)</h2>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={hist}>
                  <defs>
                    <linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="label" tick={{ fill:'#6b7280', fontSize:10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[0,100]} tick={{ fill:'#6b7280', fontSize:10 }} tickLine={false} axisLine={false} unit="%" width={35} />
                  <Tooltip content={<Tip />} />
                  <Area type="monotone" dataKey="batteryLevel_pct" name="Battery" stroke="#3b82f6" strokeWidth={2} fill="url(#bg2)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Alerts strip */}
          {alerts.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold">Recent Alerts</h2>
                <button onClick={onMarkAllRead} className="text-amber-400 hover:text-amber-300 text-sm">Mark all read</button>
              </div>
              <div className="space-y-2">
                {alerts.slice(0, 5).map(a => (
                  <div key={a._id} className={`flex items-center gap-3 p-3 rounded-xl ${!a.isRead ? 'bg-gray-800' : 'opacity-50'}`}>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${severityCfg[a.severity]?.badge}`}>{a.severity}</span>
                    <p className="text-gray-200 text-sm flex-1 truncate">{a.message}</p>
                    <span className="text-gray-500 text-xs shrink-0">{timeAgo(a.createdAt)}</span>
                    {!a.isRead && <button onClick={() => onMarkRead(a._id)} className="text-gray-500 hover:text-gray-300 text-xs">✕</button>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── PANELS ── */}
      {tab === 'panels' && (
        <div className="fade-in">
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-white font-semibold text-lg">Panel Status</h2>
            <div className="flex gap-3 text-sm">
              <span className="text-green-400">● {summary.normalCount || 0} normal</span>
              <span className="text-yellow-400">● {summary.degradedCount || 0} degraded</span>
              <span className="text-red-400">● {summary.faultCount || 0} fault</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {panels.map(p => <PanelCard key={p.panelId} panel={p} />)}
          </div>
        </div>
      )}

      {/* ── FINANCIAL ── */}
      {tab === 'financial' && financials && (
        <div className="space-y-6 fade-in">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPI icon="📅" label="Today's Savings"  value={fmt$(financials.today?.savings)}          sub={fmtKWh(financials.today?.totalEnergy_kWh) + ' generated'} color="green" />
            <KPI icon="📆" label="Monthly Savings"  value={fmt$(financials.month?.savings)}          sub={fmtKWh(financials.month?.totalEnergy_kWh) + ' generated'} color="amber" />
            <KPI icon="📊" label="Annual Projection" value={fmt$(financials.projections?.annual)}    sub="Based on monthly avg"                color="blue" />
            <KPI icon="🌱" label="CO₂ Offset Today" value={`${financials.today?.co2_kg || 0}kg`}    sub="Carbon avoided"                      color="green" />
          </div>

          {/* ROI bar */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-white font-semibold text-lg mb-4">Return on Investment</h2>
            <div className="flex items-end gap-6 mb-4">
              <div><p className="text-gray-400 text-sm">Total Saved</p><p className="text-3xl font-bold text-green-400">{fmt$(financials.roi?.totalSavings)}</p></div>
              <div className="text-gray-600 text-2xl mb-1">/</div>
              <div><p className="text-gray-400 text-sm">Install Cost</p><p className="text-3xl font-bold text-white">{fmt$(financials.roi?.installCost)}</p></div>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">Payback Progress</span>
              <span className="text-amber-400 font-medium">{financials.roi?.roi_pct?.toFixed(1)}%</span>
            </div>
            <div className="bg-gray-800 rounded-full h-3">
              <div className="bg-gradient-to-r from-amber-500 to-amber-400 h-3 rounded-full transition-all"
                style={{ width: `${Math.min(100, financials.roi?.roi_pct || 0)}%` }} />
            </div>
            {financials.projections?.paybackYears && (
              <p className="text-gray-400 text-sm mt-3">
                Estimated payback: <span className="text-white font-medium">{financials.projections.paybackYears} years</span>
              </p>
            )}
          </div>

          {/* Monthly trend chart */}
          {financials.monthlyTrend?.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">Monthly Savings Trend</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={financials.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="month" tick={{ fill:'#6b7280', fontSize:12 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill:'#6b7280', fontSize:11 }} tickLine={false} axisLine={false} unit="$" width={50} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="savings" name="Savings ($)" fill="#f59e0b" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 text-center">
              <p className="text-gray-400 text-sm mb-1">5-Year</p>
              <p className="text-xl font-bold text-white">{fmt$(financials.projections?.fiveYear)}</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 text-center">
              <p className="text-gray-400 text-sm mb-1">Grid Rate</p>
              <p className="text-xl font-bold text-white">${financials.gridRate}/kWh</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 text-center">
              <p className="text-gray-400 text-sm mb-1">Payback</p>
              <p className="text-xl font-bold text-amber-400">{financials.projections?.paybackYears || '—'} yrs</p>
            </div>
          </div>
        </div>
      )}

      {/* ── AI ── */}
      {tab === 'ai' && <PredictionCard predictions={predictions} />}
    </div>
  );
}
