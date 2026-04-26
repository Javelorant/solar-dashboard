export const fmt$ = (n) => `$${(n||0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtKW = (n) => n >= 1000 ? `${(n/1000).toFixed(2)} MW` : `${(n||0).toFixed(2)} kW`;
export const fmtKWh = (n) => n >= 1000 ? `${(n/1000).toFixed(2)} MWh` : `${(n||0).toFixed(2)} kWh`;
export const fmtPct = (n) => `${(n||0).toFixed(1)}%`;
export const fmtTemp = (n) => `${(n||0).toFixed(1)}°C`;

export const timeAgo = (d) => {
  const mins = Math.floor((Date.now() - new Date(d)) / 60000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

export const statusCfg = {
  normal:      { label: 'Normal',      dot: 'bg-green-400',  text: 'text-green-400',  badge: 'bg-green-400/10 text-green-400 border-green-400/20' },
  degraded:    { label: 'Degraded',    dot: 'bg-yellow-400', text: 'text-yellow-400', badge: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20' },
  fault:       { label: 'Fault',       dot: 'bg-red-400',    text: 'text-red-400',    badge: 'bg-red-400/10 text-red-400 border-red-400/20' },
  offline:     { label: 'Offline',     dot: 'bg-gray-400',   text: 'text-gray-400',   badge: 'bg-gray-400/10 text-gray-400 border-gray-400/20' },
};

export const severityCfg = {
  low:      { label: 'Low',      badge: 'bg-blue-400/10 text-blue-400' },
  medium:   { label: 'Medium',   badge: 'bg-yellow-400/10 text-yellow-400' },
  high:     { label: 'High',     badge: 'bg-orange-400/10 text-orange-400' },
  critical: { label: 'Critical', badge: 'bg-red-400/10 text-red-400' },
};
