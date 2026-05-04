# Communion v4 — Popup Notification System

Real-time Hebrew popup notifications with bell center, HTTP short-polling, and a clean `sendPopUp()` API.

---

## Architecture

```
server/index.js     ← Node.js API + sendPopUp() function
                         All logs go to THIS terminal window

client/src/
  components/
    CommunionProvider.jsx  ← Wrap your app with this
    Popup.jsx              ← Single popup card (top-left)
    BellCenter.jsx         ← Bell icon + expander panel
  hooks/
    usePolling.js          ← HTTP short-poll loop + sendPopUp()
  data/
    popupTypes.js          ← All 8 popup designs
  App.jsx                  ← Demo app (replace with your app)
```

---

## Quick Start

```bash
# 1. Install dependencies
npm run install:all

# 2. Run server + client together
npm run dev
```

- Server: `http://localhost:3001`  
- Client: `http://localhost:3000`  
- All popup activity is logged in the **server terminal** — no log panel in the UI.

---

## Integration

### 1. Wrap your app with `CommunionProvider`

```jsx
import CommunionProvider from './components/CommunionProvider';

function Root() {
  const { user } = useAuth(); // your auth hook

  return (
    <CommunionProvider username={user.username} pollInterval={3000}>
      <YourApp />
    </CommunionProvider>
  );
}
```

The `username` must match exactly what you use in `sendPopUp()` (case-insensitive).

### 2. Send popups from your backend

```js
const { sendPopUp } = require('./server/index');

// Accepted
sendPopUp('alice', 'accepted', {
  yaadName:   'טיח שלוריז',
  rachelName: 'רח"ל גנרי',
});

// Rejected
sendPopUp('alice', 'rejected', {
  yaadName:   'טיח שלוריז',
  rachelName: 'רח"ל גנרי',
});

// Celebration
sendPopUp('alice', 'celebration', {
  yaadName: 'טיח שלוריז',
});

// Date changed
sendPopUp('alice', 'date-changed', {
  yaadName:   'טיח שלוריז',
  rachelName: 'רח"ל גנרי',
  newDate:    '20/03/2026',
});
```

### 3. Send popups from your frontend

```js
import { sendPopUp } from './components/CommunionProvider';

await sendPopUp({
  to:   'alice',
  type: 'accepted',
  data: { yaadName: 'טיח שלוריז', rachelName: 'רח"ל גנרי' },
});
```

### 4. Trigger via REST API (curl / Postman)

```bash
curl -X POST http://localhost:3001/api/send \
  -H "Content-Type: application/json" \
  -d '{"to":"alice","type":"accepted","data":{"yaadName":"טיח שלוריז","rachelName":"רח"ל גנרי"}}'
```

---

## Popup Types

| Type | Title | Bell | Data fields |
|------|-------|------|-------------|
| `accepted` | היעד שלך הוקבל! | ✓ | yaadName, rachelName |
| `sent` | היעד שלך נשלח | — | yaadName, rachelName |
| `rejected` | היעד שלך סורב | ✓ | yaadName, rachelName |
| `celebration` | התחלנו עבודה! | ✓ | yaadName |
| `approved` | בקשתך לשיני הדרישה אושרה | ✓ | yaadName, rachelName |
| `date-changed` | תאריך קבלת התוצר השתנה | ✓ | yaadName, rachelName, newDate |
| `saved` | קיבלת תוצר! | ✓ | yaadName |
| `frozen` | היעד שלך הוקפא | ✓ | yaadName, rachelName |

---

## Behaviour

- **Popups appear top-left**, stack downward
- **Click any popup** to dismiss it immediately
- **Auto-dismiss** after 8 seconds (progress bar at bottom)
- **Bell icon** (top-left) shows unread count badge
- **Clicking bell** opens expander panel (max 5–6 items visible, scrollable)
- **Clicking a message** in the bell panel dismisses it from the list
- **"נקה הכל"** clears all bell messages at once
- `sent` type does **not** appear in the bell (per spec)
- All logs appear in the **server terminal**, not the UI

---

## Terminal Logging

The server logs all events with colour-coded ANSI output:

```
[22:14:31] ↗   sendPopUp → to:"alice"  type:"accepted"  יעד: טיח שלוריז  רח"ל: רח"ל גנרי
[22:14:34] 📬  poll user:"alice" → 1 message(s)
[22:14:34]    ↳ ↗   accepted  id:1
```

---

## Production Notes

- Replace the in-memory `messages` array with Redis or a database for persistence
- Replace short-polling with WebSockets for lower latency
- Remove the `DevPanel` component from `App.jsx` in production
- `CommunionProvider` username should come from your auth system, not user input
