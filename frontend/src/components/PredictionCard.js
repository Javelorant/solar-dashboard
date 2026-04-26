import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { fmtKWh } from '../utils/calculations';

function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-sm shadow-xl">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-300">{p.name}:</span>
          <span className="text-white font-medium">{p.value} kW</span>
        </div>
      ))}
    </div>
  );
}

export default function PredictionCard({ predictions }) {
  if (!predictions) return (
    <div className="flex flex-col items-center justify-center h-64 text-center fade-in">
      <div className="text-5xl mb-4 animate-pulse">🤖</div>
      <p className="text-white font-medium">Loading AI predictions…</p>
    </div>
  );

  const { forecast24h = [], anomalies = [], recommendations = [], degradationRisk, degradationRiskScore, weeklyEnergyPrediction_kWh, confidenceScore, modelUsed } = predictions;

  const riskColor = { low: 'text-green-400 bg-green-400/10', medium: 'text-yellow-400 bg-yellow-400/10', high: 'text-red-400 bg-red-400/10' };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-xl">AI Insights</h2>
          <p className="text-gray-400 text-sm">Powered by {modelUsed?.includes('nova') ? 'AWS Bedrock Nova' : 'Predictive Analytics (mock)'}</p>
        </div>
        {degradationRisk && (
          <span className={`text-sm px-3 py-1 rounded-full font-medium ${riskColor[degradationRisk]}`}>
            {degradationRisk === 'low' ? '✅' : degradationRisk === 'medium' ? '⚠️' : '🚨'} {degradationRisk} degradation risk
          </span>
        )}
      </div>

      {modelUsed === 'mock' && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-300">
          💡 Mock predictions active. Connect AWS Bedrock Nova in <code className="bg-blue-900/30 px-1 rounded">awsConfig.js</code> for real AI.
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Weekly Forecast', value: fmtKWh(weeklyEnergyPrediction_kWh) },
          { label: 'Degradation Score', value: `${degradationRiskScore?.toFixed(1)} / 10` },
          { label: 'Anomalies', value: anomalies.length },
          { label: 'Confidence', value: `${((confidenceScore||0)*100).toFixed(0)}%` },
        ].map(k => (
          <div key={k.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">{k.label}</p>
            <p className="text-white font-bold text-xl">{k.value}</p>
          </div>
        ))}
      </div>

      {/* 24h forecast chart */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-4">24-Hour Power Forecast (kW)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={forecast24h}>
            <defs>
              <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#6b7280" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#6b7280" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="hour" tick={{ fill:'#6b7280', fontSize:11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill:'#6b7280', fontSize:11 }} tickLine={false} axisLine={false} unit=" kW" width={45} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="upper_bound_kW" name="Upper bound" stroke="transparent" fill="url(#cg)" dot={false} />
            <Area type="monotone" dataKey="predicted_kW"   name="Predicted"   stroke="#f59e0b" strokeWidth={2.5} fill="url(#fg)" dot={false} />
            <Area type="monotone" dataKey="lower_bound_kW" name="Lower bound" stroke="transparent" fill="transparent" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Anomalies */}
      {anomalies.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-3">Detected Anomalies</h3>
          <div className="space-y-3">
            {anomalies.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl">
                <span className="text-yellow-400">⚠️</span>
                <div>
                  <p className="text-white text-sm font-medium capitalize">{a.type?.replace(/_/g,' ')}</p>
                  <p className="text-gray-300 text-sm mt-0.5">{a.description}</p>
                  <p className="text-yellow-400/60 text-xs mt-1">Score: {(a.anomalyScore * 10).toFixed(1)} / 10</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-3">AI Recommendations</h3>
          <div className="space-y-2">
            {recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-800 rounded-xl">
                <span className="text-amber-400 mt-0.5">→</span>
                <p className="text-gray-200 text-sm">{r}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
