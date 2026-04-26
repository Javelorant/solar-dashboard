import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AlertModal from './AlertModal';

export default function Navbar({ alerts, alertCount, onMarkRead, onMarkAllRead }) {
  const { user, currentSite, siteId, selectSite, logout } = useAuth();
  const [showAlerts, setShowAlerts] = useState(false);
  const [showSites,  setShowSites]  = useState(false);
  const [showUser,   setShowUser]   = useState(false);

  return (
    <>
      <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">

          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="text-xl">☀️</span>
            <span className="text-white font-bold hidden sm:block">SolarWatch <span className="text-amber-400">Pro</span></span>
          </div>

          {/* Site selector */}
          <div className="relative">
            <button onClick={() => { setShowSites(!showSites); setShowUser(false); }}
              className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="max-w-[130px] truncate">{currentSite?.siteName || 'Select site'}</span>
              <span className="text-gray-400">▾</span>
            </button>
            {showSites && (
              <div className="absolute top-12 left-0 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl min-w-[200px] z-50 p-2">
                {user?.sites?.map(s => (
                  <button key={s._id} onClick={() => { selectSite(s._id); setShowSites(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${s._id === siteId ? 'bg-amber-500/20 text-amber-400' : 'text-gray-300 hover:bg-gray-700'}`}>
                    <div className="font-medium">{s.siteName}</div>
                    {s.location && <div className="text-gray-500 text-xs">{s.location}</div>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Bell */}
            <button onClick={() => setShowAlerts(true)} className="relative p-2 text-gray-400 hover:text-white">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {alertCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {alertCount > 9 ? '9+' : alertCount}
                </span>
              )}
            </button>

            {/* User avatar */}
            <div className="relative">
              <button onClick={() => { setShowUser(!showUser); setShowSites(false); }}
                className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-sm">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </button>
              {showUser && (
                <div className="absolute right-0 top-10 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-48 z-50 overflow-hidden">
                  <div className="p-3 border-b border-gray-700">
                    <p className="text-white text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-gray-400 text-xs truncate">{user?.email}</p>
                  </div>
                  <div className="p-2">
                    <button onClick={logout} className="w-full text-left px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg text-sm">
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {(showSites || showUser) && <div className="fixed inset-0 z-30" onClick={() => { setShowSites(false); setShowUser(false); }} />}
      {showAlerts && <AlertModal alerts={alerts} onClose={() => setShowAlerts(false)} onMarkRead={onMarkRead} onMarkAllRead={onMarkAllRead} />}
    </>
  );
}
