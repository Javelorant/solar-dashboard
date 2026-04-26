import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem('sw_token'));
  const [siteId,  setSiteId]  = useState(() => localStorage.getItem('sw_site'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => {
        setUser(data.user);
        if (!siteId && data.user.sites?.length) {
          const id = data.user.sites[0]._id;
          setSiteId(id);
          localStorage.setItem('sw_site', id);
        }
      })
      .catch(() => { localStorage.removeItem('sw_token'); setToken(null); })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const { data } = await axios.post('/api/auth/login', { email, password });
    localStorage.setItem('sw_token', data.token);
    setToken(data.token);
    setUser(data.user);
    const id = data.user.sites?.[0]?._id;
    if (id) { setSiteId(id); localStorage.setItem('sw_site', id); }
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await axios.post('/api/auth/register', { name, email, password });
    localStorage.setItem('sw_token', data.token);
    setToken(data.token);
    setUser(data.user);
    const id = data.user.sites?.[0]?._id;
    if (id) { setSiteId(id); localStorage.setItem('sw_site', id); }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('sw_token');
    localStorage.removeItem('sw_site');
    setToken(null); setUser(null); setSiteId(null);
  };

  const selectSite = (id) => {
    setSiteId(id);
    localStorage.setItem('sw_site', id);
  };

  const currentSite = user?.sites?.find(s => s._id === siteId) || user?.sites?.[0];

  return (
    <Ctx.Provider value={{ user, token, loading, siteId: siteId || currentSite?._id, currentSite, login, register, logout, selectSite }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
