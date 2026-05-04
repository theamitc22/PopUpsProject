import { useState, useRef, useEffect } from 'react';
import POPUP_TYPES from '../data/popupTypes';

// ── IMPORT ICONS ─────────────────────────────────────────────────────────────
import iconBellDefault from '../assets/icons/Bell.png';
import iconBellOpen    from '../assets/icons/Bell2.png';

// ── ANIMATION STYLES ─────────────────────────────────────────────────────────
const animationStyles = `
  @keyframes swooshOut {
    0% { opacity: 1; transform: translateX(0); max-height: 120px; margin-bottom: 8px; padding: 10px 12px; }
    40% { opacity: 0; transform: translateX(-30px); }
    100% { opacity: 0; transform: translateX(-100%); max-height: 0; margin-bottom: 0; padding: 0; border: 0; }
  }
  .bell-item-exit {
    animation: swooshOut 0.4s ease-in-out forwards;
    pointer-events: none;
  }
`;

// ── HELPER: Theme Colors ─────────────────────────────────────────────────────
function getThemeColor(hexColor) {
  if (!hexColor) return { bg: '#f8fafc', text: '#334155' };
  let hex = hexColor.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const bigint = parseInt(hex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return { bg: `rgba(${r}, ${g}, ${b}, 0.16)`, text: hexColor };
}

/* ── Single Bell Item ─────────────────────────────────────────────────────── */
function BellItem({ msg, onDismiss }) {
  const [isExiting, setIsExiting] = useState(false);

  const type = POPUP_TYPES.find(t => t.id === msg.type);
  if (!type) return null;
  
  const c = type.colors || {};
  const d = msg.data || {};
  const subtitle = type.subtitle(d);
  const iconSrc = type.iconSrc;

  // ── Timestamp Logic ──
  const now = new Date(msg.timestamp || Date.now());
  const today = new Date();
  
  const isToday = now.getDate() === today.getDate() && 
                  now.getMonth() === today.getMonth() && 
                  now.getFullYear() === today.getFullYear();

  const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' });
  
  // If today, show only time. Else show "Date Time"
  const displayTime = isToday ? timeStr : `${dateStr} ${timeStr}`;

  // ── 1. NAVIGATION CLICK HANDLER ────────────────────────────────────────────
  function handleMainClick() {
    if (type.getRoute) {
      const path = type.getRoute(d);
      console.log(`🚀 Navigating to: ${path}`);
      // window.location.href = path; 
    } else {
      console.log("📍 Placeholder: No route defined for this type. Data:", d);
    }
  }

  // ── 2. DELETE CLICK HANDLER ────────────────────────────────────────────────
  function handleDelete(e) {
    e.stopPropagation(); 
    setIsExiting(true);
    setTimeout(() => {
      onDismiss(msg._bellId);
    }, 400);
  }

  return (
    <div
      onClick={handleMainClick}
      className={isExiting ? 'bell-item-exit' : ''}
      style={{
        background: c.headerBg, 
        marginBottom: '8px',
        borderRadius: '10px',
        padding: '10px 10px', // Reduced side padding slightly to give text more room
        cursor: 'pointer',
        direction: 'rtl',
        position: 'relative',
        transition: 'filter 0.15s, transform 0.2s',
        display: 'flex',
        justifyContent: 'space-between', 
        alignItems: 'flex-start', 
        gap: '8px', // Reduced gap between main content and timestamp column
        border: '1px solid rgba(0,0,0,0.04)'
      }}
      onMouseEnter={e => {
        if (!isExiting) {
            e.currentTarget.style.filter = 'brightness(0.97)';
            e.currentTarget.style.transform = 'scale(0.99)';
        }
      }}
      onMouseLeave={e => {
        if (!isExiting) {
            e.currentTarget.style.filter = 'brightness(1)';
            e.currentTarget.style.transform = 'scale(1)';
        }
      }}
    >
      
      {/* ── RIGHT SIDE: Icon + Texts ── */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
        {iconSrc && (
          <img 
            src={iconSrc} 
            alt="" 
            style={{ width: '26px', height: '26px', objectFit: 'contain', flexShrink: 0, marginTop: '6px' }} 
          />
        )}

        {/* Text Container: Added flex: 1 and width: 100% to maximize width */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1, minWidth: 0, width: '100%' }}>
          <div style={{ 
            color: c.titleColor, 
            fontWeight: 900, 
            fontSize: '1rem', 
            lineHeight: 1.2,
            textAlign: 'right',
            width: '100%'
          }}>
            {type.header.title}
          </div>

          <div style={{
            color: c.subtitleColor,
            fontWeight: 600,
            fontSize: '0.85rem',
            lineHeight: 1.35,
            marginTop: '2px',
            textAlign: 'right',
            width: '100%',     // Forces text to take full available width
            wordBreak: 'break-word' // Ensures long words wrap correctly
          }}>
            {subtitle}
          </div>
        </div>
      </div>

      {/* ── LEFT SIDE: Timestamp + Close ── */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'flex-end', 
        gap: '2px', 
        flexShrink: 0, // Prevents this column from squishing the text
        marginLeft: '2px',
      }}>
        
        {/* Timestamp (One Line) */}
        <div style={{
          fontSize: '0.7rem',
          fontWeight: 600, 
          color: c.titleColor,
          opacity: 0.6,
          lineHeight: 1,
          whiteSpace: 'nowrap', // Keeps date/time on one line
          marginTop: '3px'
        }}>
          {displayTime}
        </div>

        {/* Close Button */}
        <button
          onClick={handleDelete}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: c.titleColor,
            opacity: 0.4,
            fontSize: '18px',
            lineHeight: 1,
            padding: '2px',
            marginTop: '2px',
            transition: 'opacity 0.2s'
          }}
          title="מחק"
          onMouseEnter={e => e.currentTarget.style.opacity = 1}
          onMouseLeave={e => e.currentTarget.style.opacity = 0.4}
        >
          ×
        </button>
      </div>

    </div>
  );
}

/* ── Main Component ────────────────────────────────────────────────────────── */
export default function BellCenter({ bell, onDismissBell, onClearBell }) {
  const [open, setOpen] = useState(false);
  const panelRef        = useRef(null);
  const [shake, setShake] = useState(false);

  const visible = bell.filter(m => {
    const t = POPUP_TYPES.find(p => p.id === m.type);
    return t && t.addToBell;
  });
  const count = visible.length;

  const prevCountRef = useRef(count);
  useEffect(() => {
    if (count > prevCountRef.current && !open) {
      setShake(true);
      setTimeout(() => setShake(false), 700);
    }
    prevCountRef.current = count;
  }, [count, open]);

  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div ref={panelRef} style={{ position: 'relative', display: 'inline-block' }}>
      <style>{animationStyles}</style>

      {/* ── Bell Button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'relative', width: '44px', height: '44px',
          background: 'none', border: 'none', padding: 0,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <img 
          src={open ? iconBellOpen : iconBellDefault} 
          alt="Bell"
          style={{
            width: '28px', height: '28px', objectFit: 'contain',
            animation: shake ? 'bellShake 0.6s ease' : 'none',
            transformOrigin: 'top center', transition: 'transform 0.1s'
          }}
        />
        {count > 0 && (
          <span style={{
            position: 'absolute', top: '2px', right: '2px',
            minWidth: '17px', height: '17px',
            background: '#D0BCFF', color: '#302F2F',
            fontSize: '9px', fontWeight: 800,
            borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 3px', lineHeight: 1, border: '2px solid #fff',
          }}>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {/* ── Dropdown Panel ── */}
      {open && (
        <div style={{
          position: 'absolute', top: '52px', left: 0, 
          width: '450px', 
          background: '#fff', borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 10px 40px rgba(0,0,0,0.16), 0 2px 8px rgba(0,0,0,0.08)',
          overflow: 'hidden', zIndex: 10000,
          fontFamily: "'Assistant', 'Noto Sans Hebrew', sans-serif", direction: 'rtl',
          animation: 'fadeDropdown 0.2s cubic-bezier(.4,0,.2,1)',
        }}>
          
          {/* Floating Clear All */}
          {visible.length > 0 && (
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '40px',
              zIndex: 20, pointerEvents: 'none',
              background: 'linear-gradient(to bottom, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 100%)'
            }}>
              <button
                onClick={onClearBell}
                style={{
                  pointerEvents: 'auto', position: 'absolute', top: '8px', 
                  right: '16px',
                  background: '#fff', border: '1px solid #fee2e2', borderRadius: '20px',
                  color: '#EF4444', fontSize: '11px', fontWeight: 700, padding: '3px 12px',
                  cursor: 'pointer', boxShadow: '0 2px 5px rgba(239, 68, 68, 0.1)',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#EF4444'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#EF4444'; }}
              >
                נקה הכל
              </button>
            </div>
          )}

          {/* List */}
          <div style={{ 
            maxHeight: '400px', 
            overflowY: 'auto',
            overflowX: 'hidden',
            paddingTop: visible.length > 0 ? '42px' : '0', paddingBottom: '10px',
            paddingLeft: '12px', paddingRight: '12px' 
          }}>
            {visible.length === 0 ? (
              <div style={{ padding: '40px 16px', textAlign: 'center', color: '#94A3B8', fontSize: '13px', fontWeight: 500 }}>
                <img src={iconBellDefault} alt="" style={{ width: '40px', height: '40px', opacity: 0.4, marginBottom: '10px' }} />
                <div>אין הודעות חדשות</div>
              </div>
            ) : (
              visible.map(m => <BellItem key={m._bellId} msg={m} onDismiss={onDismissBell} />)
            )}
          </div>
        </div>
      )}
    </div>
  );
}