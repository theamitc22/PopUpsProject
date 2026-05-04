/**
 * usePolling.js — v6 (Dismissal Enabled)
 * ══════════════════════════════════════
 * - Fetches history on load.
 * - Polls for new popups.
 * - Sends DELETE request when you click 'X' or 'Clear All'.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import POPUP_TYPES from '../data/popupTypes';

const API_URL = process.env.REACT_APP_API_URL || '';

export function usePolling({ username, interval = 3000, enabled = true }) {
  const [popups, setPopups]  = useState([]);
  const [bell,   setBell]    = useState([]);
  const lastCheckRef         = useRef(Date.now());

  // 1. Fetch History (Restore Bell)
  useEffect(() => {
    if (!username) { setBell([]); return; }

    const fetchHistory = async () => {
      try {
        const normalizedUser = username.toLowerCase().trim();
        const res = await fetch(`${API_URL}/api/history?user=${encodeURIComponent(normalizedUser)}`);
        if (!res.ok) return;
        
        const json = await res.json();
        const historyItems = [];
        
        (json.messages || []).forEach(m => {
          const t = POPUP_TYPES.find(p => p.id === m.type);
          if (t && t.addToBell) {
            historyItems.push({ ...m, _bellId: `bell_${m.id}` });
          }
        });
        setBell(historyItems.reverse());
      } catch (e) { console.error("History error:", e); }
    };
    fetchHistory();
  }, [username]);

  // 2. Poll for New Messages
  useEffect(() => {
    if (!username) return;
    const key = `poll_since_${username.toLowerCase().trim()}`;
    const saved = localStorage.getItem(key);
    lastCheckRef.current = saved ? Number(saved) : Date.now();
  }, [username]);

  useEffect(() => {
    if (!username || !enabled) return;
    const tick = async () => {
      try {
        const normalizedUser = username.toLowerCase().trim();
        const since = lastCheckRef.current;
        const res  = await fetch(`${API_URL}/api/poll?user=${encodeURIComponent(normalizedUser)}&since=${since}`);
        if (!res.ok) return;
        const json = await res.json();

        lastCheckRef.current = json.serverTime || Date.now();
        localStorage.setItem(`poll_since_${normalizedUser}`, lastCheckRef.current);

        if (json.messages?.length > 0) {
          setPopups(prev => [...prev, ...json.messages].slice(-10));
          
          const newBellItems = [];
          json.messages.forEach(m => {
            const t = POPUP_TYPES.find(p => p.id === m.type);
            if (t && t.addToBell) {
              newBellItems.push({
                ...m,
                _bellId: `bell_${m.id}_${Date.now()}` // Unique bell ID
              });
            }
          });
          if (newBellItems.length > 0) {
            setBell(prev => [...newBellItems.reverse(), ...prev]);
          }
        }
      } catch (err) { console.error(err); }
    };
    const iv = setInterval(tick, interval);
    tick();
    return () => clearInterval(iv);
  }, [username, interval, enabled]);

  // ── DISMISSAL LOGIC (The part you asked about!) ────────────────────────────

  const dismissPopup = useCallback((id) => {
    setPopups(prev => prev.filter(p => p.id !== id));
  }, []);

  // DELETE SINGLE (Called by Bell Item 'X')
  const dismissBell = useCallback((bellId) => {
    setBell(prev => {
      const msg = prev.find(b => b._bellId === bellId);
      const newBell = prev.filter(b => b._bellId !== bellId); // Update UI instantly
      
      // Tell server to delete it forever
      if (msg && msg.id) {
        fetch(`${API_URL}/api/dismiss`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: [msg.id] })
        }).catch(e => console.error("Dismiss failed", e));
      }
      return newBell;
    });
  }, []);

  // CLEAR ALL (Called by 'Clear All' button)
  const clearBell = useCallback(() => {
    setBell(prev => {
      const ids = prev.map(m => m.id).filter(Boolean); // Get all real IDs
      
      // Tell server to delete all forever
      if (ids.length > 0) {
        fetch(`${API_URL}/api/dismiss`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids })
        }).catch(e => console.error("Clear failed", e));
      }
      return []; // Wipe UI instantly
    });
  }, []);

  return { popups, bell, dismissPopup, dismissBell, clearBell };
}

export async function sendPopUp({ to, type, data = {} }) {
  const res = await fetch(`${API_URL}/api/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, type, data }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}