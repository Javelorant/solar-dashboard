import React, { useEffect } from 'react';
import { severityCfg, timeAgo } from '../utils/calculations';

const icons = { fault:'🔴', overheat:'🔥', underperformance:'📉', battery_low:'🪫', voltage_anomaly:'⚡' };

export default function AlertModal({ alerts, onClose, onMarkRead, onMarkAllRead }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);

  const unread = alerts.filter(a => !a.isRead).length;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-gray-900 border-l border-gray-800 z-50 flex flex-col slide-in">
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div>
            <h2 className="text-white font-bold text-lg">Alerts</h2>
            {unread > 0 && <p className="text-red-400 text-sm">{unread} unread</p>}
          </div>
          <div className="flex items-center gap-3">
            {unread > 0 && <button onClick={onMarkAllRead} className="text-amber-400 text-sm hover:text-amber-300">Mark all read</button>}
            <button onClick={onClose} className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white">✕</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-60 text-center">
              <div className="text-5xl mb-3">✅</div>
              <p className="text-white font-medium">All clear!</p>
              <p className="text-gray-400 text-sm mt-1">No active alerts</p>
            </div>
          ) : alerts.map(a => (
            <div key={a._id} className={`rounded-xl border p-4 ${!a.isRead ? 'bg-gray-800 border-gray-700' : 'bg-gray-900 border-gray-800 opacity-60'}`}>
              <div className="flex items-start gap-3">
                <span className="text-xl">{icons[a.type] || '⚠️'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${severityCfg[a.severity]?.badge}`}>{a.severity}</span>
                    {!a.isRead && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />}
                  </div>
                  <p className="text-gray-200 text-sm">{a.message}</p>
                  <p className="text-gray-600 text-xs mt-1">{timeAgo(a.createdAt)}</p>
                </div>
                {!a.isRead && (
                  <button onClick={() => onMarkRead(a._id)} className="text-xs text-gray-500 hover:text-gray-300 bg-gray-700 px-2 py-1 rounded-lg shrink-0">
                    Dismiss
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
