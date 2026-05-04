/**
 * CommunionProvider.jsx — v4 (Fixed: Separated Containers)
 * ════════════════════════════════════════════════════════
 * Wraps the app. 
 * Defines TWO separate fixed zones so the bell never jumps.
 */

import Popup      from './Popup';
import BellCenter from './BellCenter';
import { usePolling, sendPopUp as _sendPopUp } from '../hooks/usePolling';

export const sendPopUp = _sendPopUp;

export default function CommunionProvider({
  username,
  pollInterval = 3000,
  children,
}) {
  const { popups, bell, dismissPopup, dismissBell, clearBell } =
    usePolling({ username, interval: pollInterval, enabled: !!username });

  function handlePopupDismiss(id) {
    dismissPopup(id);
  }

  return (
    <>
      {children}

      {/* ── ZONE 1: The Bell (Fixed Anchor) ── */}
      {/* This container is small and never grows, preventing the 'jump' */}
      {username && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '24px',
          zIndex: 10000, // Higher z-index so bell is always clickable
          width: '44px', // Fixed width to prevent layout shifts
          height: '44px',
          direction: 'ltr', // Force LTR to keep it pinned to the left
        }}>
          <BellCenter
            bell={bell}
            onDismissBell={dismissBell}
            onClearBell={clearBell}
          />
        </div>
      )}

      {/* ── ZONE 2: The Popup Stack (Flows below the bell) ── */}
      {/* Completely separate container starting 80px down */}
      <div style={{
        position: 'fixed',
        top: '80px',   // Starts below the bell area
        left: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start', // Ensures popups align left
        gap: '12px',
        pointerEvents: 'none', // Clicks pass through empty space
        direction: 'ltr', // Force LTR alignment for the stack container
      }}>
        {popups.map(p => (
          <div key={p.id} style={{ pointerEvents: 'auto' }}>
            <Popup message={p} onDismiss={handlePopupDismiss} />
          </div>
        ))}
      </div>
    </>
  );
}