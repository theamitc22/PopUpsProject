import { useState, useEffect } from 'react';
import POPUP_TYPES from '../data/popupTypes';
import '../styles/global.css';

function BodyText({ text, highlight, highlightColor }) {
  if (!text) return null;

  if (!highlight) {
    return text.split('\n').map((line, i) => <span key={i}>{i > 0 && <br />}{line}</span>);
  }

  const quoted = `"${highlight}"`;
  const parts = text.split(quoted);

  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part.split('\n').map((line, li) => <span key={li}>{li > 0 && <br />}{line}</span>)}
          {i < parts.length - 1 && (
            <span style={{ color: highlightColor, fontWeight: 700 }}>"{highlight}"</span>
          )}
        </span>
      ))}
    </>
  );
}

export default function Popup({ message, onDismiss }) {
  const type = POPUP_TYPES.find(t => t.id === message.type);
  if (!type) return null;

  const [mounted, setMounted] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    // Small delay to allow enter animation
    const t1 = setTimeout(() => setMounted(true), 50);
    const t2 = setTimeout(() => dismiss(), 8000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  function dismiss() {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => onDismiss(message.id), 350);
  }

  const c = type.colors;
  const d = message.data || {};
  const bodyText = type.body(d);
  const hlText = type.highlight(d);
  const subtitle = type.subtitle(d);
  const iconSrc = type.iconSrc;

  const visible = mounted && !leaving;

  return (
    <div
      className="popup"
      onClick={dismiss}
      title="לחץ לסגירה"
      style={{
        // Relative positioning allows it to stack in the Provider's flex container
        position: 'relative',
        
        // ── WIDTH SETTINGS ──
        width: '450px',      // Very wide to fit text on one line
        maxWidth: 'none',    // <--- CRITICAL: Overrides 'max-width: 350px' from global.css
        
        marginBottom: '4px',
        fontFamily: "'Assistant', 'Noto Sans Hebrew', sans-serif",
        direction: 'rtl',
        
        // Animation
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateX(0)' : 'translateX(-50px)',
        
        transition: 'all 0.35s cubic-bezier(.4,0,.2,1)',
        pointerEvents: leaving ? 'none' : 'auto',
      }}
    >
      {/* Progress bar */}
      <div style={{
        position: 'absolute', bottom: 0, right: 0, left: 0,
        height: '3px', background: c.progressColor,
        animation: 'shrinkBar 8s linear forwards',
        transformOrigin: 'right',
      }} />

      {/* Header */}
      <div className="popup-header" style={{ background: c.headerBg, color: c.headerText }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
          
          {iconSrc && (
            <img 
              src={iconSrc} 
              alt="icon" 
              style={{ width: '32px', height: '32px', objectFit: 'contain', flexShrink: 0 }} 
            />
          )}

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'flex-start', 
            justifyContent: 'center',
            flex: 1,
            minWidth: 0,
            textAlign: 'right'
          }}>
            <div className="title" style={{ color: c.titleColor, fontWeight: 900, width: '100%', lineHeight: 1.2 }}>
                {type.header.title}
            </div>
            
            {subtitle && (
              <div className="popup-subtitle" style={{ 
                color: c.subtitleColor, 
                fontWeight: 600, 
                fontSize: '0.875rem',
                width: '100%',
                marginTop: '4px',
                padding: 0, 
                border: 'none',
                background: 'transparent',
                wordBreak: 'break-word'
              }}>
                {subtitle}
              </div>
            )}
          </div>
          
        </div>

        <button
          className="close-btn"
          onClick={e => { e.stopPropagation(); dismiss(); }}
          style={{ alignSelf: 'flex-start', marginTop: '-2px', flexShrink: 0 }}
        >
          ×
        </button>
      </div>

      {bodyText && (
        <div className="popup-body" style={{ background: c.bodyBg, padding: '10px 12px 14px', color: c.bodyText }}>
          <BodyText text={bodyText} highlight={hlText} highlightColor={c.highlightColor} />
        </div>
      )}
    </div>
  );
}