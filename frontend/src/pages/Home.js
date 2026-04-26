import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import Navbar    from '../components/Navbar';
import Dashboard from '../components/Dashboard';

export default function Home() {
  const { token, siteId, currentSite } = useAuth();
  const [current,     setCurrent]     = useState(null);
  const [history,     setHistory]     = useState(null);
  const [financials,  setFinancials]  = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [alerts,      setAlerts]      = useState([]);
  const [alertSum,    setAlertSum]    = useState(null);
  const [liveAlert,   setLiveAlert]   = useState(null);
  const [range,       setRange]       = useState('7d');
  const [loading,     setLoading]     = useState(true);
  const socketRef = useRef(null);

  const fetchAll = useCallback(async () => {
    if (!siteId || !token) return;
    try {
      const [cur, hist, fin, pred, alrt, asum] = await Promise.allSettled([
        dashboardService.getCurrent(siteId, token),
        dashboardService.getHistory(siteId, token, range),
        dashboardService.getFinancials(siteId, token),
        dashboardService.getPredictions(siteId, token),
        dashboardService.getAlerts(siteId, token),
        dashboardService.getAlertSummary(siteId, token),
      ]);
      if (cur.status  === 'fulfilled') setCurrent(cur.value);
      if (hist.status === 'fulfilled') setHistory(hist.value);
      if (fin.status  === 'fulfilled') setFinancials(fin.value);
      if (pred.status === 'fulfilled') setPredictions(pred.value);
      if (alrt.status === 'fulfilled') setAlerts(alrt.value.alerts || []);
      if (asum.status === 'fulfilled') setAlertSum(asum.value.summary);
    } finally { setLoading(false); }
  }, [siteId, token, range]);

  useEffect(() => { setLoading(true); fetchAll(); }, [siteId, range]);
  useEffect(() => { const t = setInterval(fetchAll, 60000); return () => clearInterval(t); }, [fetchAll]);

  // WebSocket real-time
  useEffect(() => {
    if (!siteId) return;
    const socket = io('http://localhost:5000', { transports: ['websocket','polling'] });
    socketRef.current = socket;
    socket.on('connect', () => socket.emit('join_site', siteId));
    socket.on('panel_update', data => setCurrent(p => p ? { ...p, ...data } : data));
    socket.on('new_alert', ({ alert }) => {
      setAlerts(p => [alert, ...p]);
      setLiveAlert(alert);
      setTimeout(() => setLiveAlert(null), 6000);
    });
    return () => { socket.emit('leave_site', siteId); socket.disconnect(); };
  }, [siteId]);

  const onRangeChange = (r) => setRange(r);
  const onMarkRead    = async (id) => {
    await dashboardService.markRead(id, token);
    setAlerts(p => p.map(a => a._id === id ? { ...a, isRead: true } : a));
  };
  const onMarkAllRead = async () => {
    await dashboardService.markAllRead(siteId, token);
    setAlerts(p => p.map(a => ({ ...a, isRead: true })));
  };
  const onResolve = async (id) => {
    await dashboardService.resolveAlert(id, token);
    setAlerts(p => p.filter(a => a._id !== id));
  };
  const onInjectFault = async () => {
    await dashboardService.injectFault(siteId, token, 'PANEL-B2');
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-spin" style={{ animationDuration: '3s' }}>☀️</div>
        <p className="text-gray-400">Loading dashboard…</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar alerts={alerts} alertCount={alertSum?.totalUnread || 0} onMarkRead={onMarkRead} onMarkAllRead={onMarkAllRead} />

      {liveAlert && (
        <div className="fixed top-20 right-4 z-50 bg-red-900/90 border border-red-500/50 rounded-xl p-4 shadow-2xl max-w-sm fade-in">
          <p className="text-red-300 font-medium text-sm">🚨 New Alert</p>
          <p className="text-white text-sm mt-1">{liveAlert.message}</p>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Dashboard
          current={current} history={history} financials={financials}
          predictions={predictions} alerts={alerts} range={range}
          onRangeChange={onRangeChange} onMarkRead={onMarkRead}
          onMarkAllRead={onMarkAllRead} onResolve={onResolve}
          onInjectFault={onInjectFault} site={currentSite}
        />
      </main>
    </div>
  );
}
