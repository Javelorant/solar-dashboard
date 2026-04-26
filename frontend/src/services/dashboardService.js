import axios from 'axios';

const h = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const dashboardService = {
  getCurrent:     (siteId, token)         => axios.get(`/api/dashboard/${siteId}/current`,            h(token)).then(r => r.data),
  getHistory:     (siteId, token, range)  => axios.get(`/api/dashboard/${siteId}/history?range=${range}`, h(token)).then(r => r.data),
  getFinancials:  (siteId, token)         => axios.get(`/api/dashboard/${siteId}/financial`,           h(token)).then(r => r.data),
  getPredictions: (siteId, token)         => axios.get(`/api/dashboard/${siteId}/predictions`,         h(token)).then(r => r.data),
  injectFault:    (siteId, token, panelId)=> axios.post(`/api/dashboard/${siteId}/inject-fault`, { panelId }, h(token)).then(r => r.data),

  getAlerts:      (siteId, token)         => axios.get(`/api/alerts/${siteId}`,            h(token)).then(r => r.data),
  getAlertSummary:(siteId, token)         => axios.get(`/api/alerts/${siteId}/summary`,    h(token)).then(r => r.data),
  markRead:       (alertId, token)        => axios.patch(`/api/alerts/${alertId}/read`,  {}, h(token)).then(r => r.data),
  markAllRead:    (siteId, token)         => axios.patch(`/api/alerts/${siteId}/read-all`, {}, h(token)).then(r => r.data),
  resolveAlert:   (alertId, token)        => axios.patch(`/api/alerts/${alertId}/resolve`, {}, h(token)).then(r => r.data),
};
