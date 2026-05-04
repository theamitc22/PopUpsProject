/**
 * App.jsx — Demo (v4)
 * ───────────────────
 * A minimal demo that shows CommunionProvider in action.
 * All logs go to the server terminal — none on the page.
 *
 * In your REAL project:
 *   1. Import CommunionProvider
 *   2. Wrap your root with it, pass the logged-in username
 *   3. Call sendPopUp() from your backend (server/index.js)
 *      — or from your frontend with the exported sendPopUp()
 *   4. Done. Popups + bell appear top-left automatically.
 *
 * This demo file includes a small dev panel (bottom-right) so you
 * can test triggers locally. Remove it in production.
 */

import { useState } from 'react';
import CommunionProvider, { sendPopUp } from './components/CommunionProvider';
import POPUP_TYPES from './data/popupTypes';
import './styles/global.css';

// ── Dev test panel ────────────────────────────────────────────────────────────
function DevPanel({ myUsername }) {
  const [to,      setTo]      = useState('');
  const [type,    setType]    = useState('accepted');
  const [yaad,    setYaad]    = useState('טיח שלוריז');
  const [rachel,  setRachel]  = useState('רח"ל גנרי');
  const [newDate, setNewDate] = useState('20/03/2026');
  const [status,  setStatus]  = useState(null); // null | 'sending' | 'ok' | 'err'

  async function handleSend() {
    const recipient = to.trim() || myUsername;
    if (!recipient) return;
    setStatus('sending');
    try {
      await sendPopUp({
        to:   recipient,
        type,
        data: { yaadName: yaad, rachelName: rachel, newDate },
      });
      setStatus('ok');
      setTimeout(() => setStatus(null), 2200);
    } catch (e) {
      console.error(e);
      setStatus('err');
      setTimeout(() => setStatus(null), 2200);
    }
  }

  const currentType = POPUP_TYPES.find(t => t.id === type);
  const accentColor = currentType?.colors?.iconBg || '#2563EB';

  const s = {
    label:  { display: 'block', fontSize: '10px', fontWeight: 700, color: '#000000', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' },
    input:  { width: '100%', padding: '7px 10px', border: '1px solid #334155', background: '#ffffff', color: '#000000', fontSize: '12.5px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', direction: 'rtl' },
    select: { width: '100%', padding: '7px 10px',  border: '1px solid #334155', background: '#ffffff', color: '#000000', fontSize: '12.5px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', direction: 'rtl', cursor: 'pointer' },
  };

  return (
    <div style={{
      position: 'fixed', bottom: '20px', right: '20px',
      width: '270px',
      background: '#a7a7a7',
      border: '1px solid #000000',
      padding: '16px',
      fontFamily: "'Assistant', 'Noto Sans Hebrew', sans-serif",
      zIndex: 100,
    }}>
      <div >
        לא יהיה את זה שמתי את זה זה פה רק לבדיקות
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
        <div>
          <label style={s.label}>לאיזה יוזר לשלוח</label>
          <input value={to} onChange={e => setTo(e.target.value)}
            placeholder={myUsername || 'username…'} style={s.input} />
        </div>

        <div>
          <label style={s.label}>סוג ההודעה</label>
          <select value={type} onChange={e => setType(e.target.value)} style={s.select}>
            {POPUP_TYPES.map(t => (
              <option key={t.id} value={t.id}>{t.header.title}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={s.label}>שם היעד</label>
          <input value={yaad} onChange={e => setYaad(e.target.value)} style={s.input} />
        </div>

        {['accepted','rejected','approved','date-changed','frozen'].includes(type) && (
          <div>
            <label style={s.label}>שם הרח"ל</label>
            <input value={rachel} onChange={e => setRachel(e.target.value)} style={s.input} />
          </div>
        )}

        {type === 'date-changed' && (
          <div>
            <label style={s.label}>תאריך חדש</label>
            <input value={newDate} onChange={e => setNewDate(e.target.value)} style={s.input} />
          </div>
        )}

        <button onClick={handleSend} style={{
          width: '100%', padding: '9px',
          border: 'none',
          background: status === 'ok'  ? '#16A34A'
                    : status === 'err' ? '#EF4444'
                    : accentColor,
          color: 'white', fontSize: '13px', fontWeight: 700,
          cursor: 'pointer', fontFamily: 'inherit',
          transition: 'background 0.2s',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
        }}>
          {status === 'sending' ? '…'
          : status === 'ok'     ? '✓ נשלח!'
          : status === 'err'    ? '✕ שגיאה'
          : `${currentType?.header.icon || '↗'} שלח`}
        </button>
      </div>
    </div>
  );
}

// ── Main app ──────────────────────────────────────────────────────────────────
export default function App() {
  // In your real app, replace this with the actual logged-in user from your auth system
  const [username, setUsername] = useState('');
  const [draft,    setDraft]    = useState('');

  // ── Login screen (demo only) ──
  if (!username) {
    return (
      <div style={{
        minHeight: '100vh', background: '#F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Assistant', 'Noto Sans Hebrew', sans-serif",
      }}>
        <div style={{
          background: '#ffffff', 
          padding: '32px', width: '300px',
          border: '1px solid #334155',
          boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
          textAlign: 'center',
        }}>
          <h2 style={{ margin: '0 0 4px', color: '#000000', fontSize: '22px', fontWeight: 800 }}>
            ניסיון
          </h2>
          <input
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && draft.trim() && setUsername(draft.trim().toLowerCase())}
            placeholder="שם משתמש…"
            autoFocus
            dir="rtl"
            style={{
              width: '100%', padding: '10px 12px',
              border: '1.5px solid #334155', background: '#ffffff',
              color: '#000000', fontSize: '14px', fontFamily: 'inherit',
              outline: 'none', boxSizing: 'border-box', marginBottom: '10px',
              direction: 'rtl', textAlign: 'right',
            }}
          />
          <button
            onClick={() => draft.trim() && setUsername(draft.trim().toLowerCase())}
            style={{
              width: '100%', padding: '10px',
              border: 'none',
              background: draft.trim() ? '#2563EB' : '#4190ff',
              color: 'white', fontSize: '14px', fontWeight: 700,
              cursor: draft.trim() ? 'pointer' : 'not-allowed',
              fontFamily: 'inherit', transition: 'background 0.15s',
            }}
          >
            התחל ↗
          </button>
        </div>
      </div>
    );
  }

  // ── Main app with CommunionProvider ──
  return (
    <CommunionProvider username={username} pollInterval={3000}>

      {/* Your actual application content goes here */}
      <div style={{
        minHeight: '100vh', background: '#F8FAFC',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Assistant', 'Noto Sans Hebrew', sans-serif",
        gap: '10px',
      }}>
        <div style={{ fontSize: '18px', color: '#64748B', fontWeight: 600 }}>
          מחובר כ: <strong style={{ color: '#1e293b' }}>{username}</strong>
        </div>
        <button
          onClick={() => { setUsername(''); setDraft(''); }}
          style={{
            marginTop: '12px', padding: '7px 16px',
            border: '1px solid #E2E8F0', background: 'white',
            color: '#64748B', fontSize: '12px', cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          החלף משתמש
        </button>
      </div>

      {/* Dev test panel — REMOVE in production */}
      <DevPanel myUsername={username} />

    </CommunionProvider>
  );
}
