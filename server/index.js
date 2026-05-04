/**
 * Communion Server — v7 (Final Optimized)
 * ═══════════════════════════════════════
 * - Hard Delete: 'Clear' completely removes messages.
 * - Smart Save: Never saves 'sent' type (saves disk space).
 * - Limit: Keeps max 5000 messages in memory.
 */

'use strict';

const express = require('express');
const cors    = require('cors');
const fs      = require('fs');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── CONFIGURATION ─────────────────────────────────────────────────────────────
const DB_FILE = path.resolve(__dirname, 'messages.json');
const MAX_HISTORY = 5000;

app.use(cors());
app.use(express.static(path.join(__dirname, '../client/build')));

// ── HELPERS ──────────────────────────────────────────────────────────────────
const C = {
  reset: '\x1b[0m', green: '\x1b[32m', yellow: '\x1b[33m', 
  blue: '\x1b[34m', magenta: '\x1b[35m', cyan: '\x1b[36m', 
  red: '\x1b[31m', grey: '\x1b[90m', white: '\x1b[97m', dim: '\x1b[2m'
};

function log(msg, color = C.grey) {
  const time = new Date().toLocaleTimeString('he-IL', { hour12: false });
  process.stdout.write(`${C.dim}[${time}]${C.reset} ${color}${msg}${C.reset}\n`);
}

function logBox(lines) {
  const width = Math.max(...lines.map(l => l.text.length)) + 4;
  const bar   = '─'.repeat(width);
  console.log(`\n${C.grey}  ╭${bar}╮${C.reset}`);
  lines.forEach(l => {
    const pad = width - l.text.length;
    const padLeft  = Math.floor(pad / 2);
    console.log(`${C.grey}  │${C.reset} ${' '.repeat(padLeft)}${l.color || ''}${l.text}${C.reset}${' '.repeat(pad - padLeft)} ${C.grey}│${C.reset}`);
  });
  console.log(`${C.grey}  ╰${bar}╯${C.reset}\n`);
}

const TYPE_ICONS = {
  accepted: '↗  ', sent: '➤  ', rejected: '✕  ', celebration: '★  ',
  approved: '✎  ', 'date-changed': '📅 ', saved: '✓  ', frozen: '❄  ',
};

// ── SMART STORAGE ────────────────────────────────────────────────────────────
let messages = [];
let msgSeq   = 1;

// 1. Load on Startup
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    messages = JSON.parse(raw);
    
    // Prune if too large
    if (messages.length > MAX_HISTORY) {
      messages = messages.slice(-MAX_HISTORY);
    }
    // Restore ID sequence
    if (messages.length > 0) {
      msgSeq = Math.max(...messages.map(m => m.id)) + 1;
    }
    log(`💾 Loaded ${messages.length} messages`, C.magenta);
  } catch (err) {
    log(`⚠  Database corrupted: ${err.message}`, C.red);
  }
} else {
  saveMessages(); 
}

// 2. Save Helper (The Optimized Logic)
function saveMessages() {
  // A. Prune Memory (Limit 5000)
  if (messages.length > MAX_HISTORY) {
    messages = messages.slice(-MAX_HISTORY);
  }

  // B. Filter for Disk (Exclude 'sent' type)
  // We keep 'sent' in messages[] (memory) so polling sees it,
  // but we remove it from diskData (file) to save space.
  const diskData = messages.filter(m => m.type !== 'sent');

  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(diskData, null, 2));
  } catch (err) {
    log(`🔥 FAILED TO SAVE: ${err.message}`, C.red);
  }
}

// ── API FUNCTIONS ────────────────────────────────────────────────────────────
function sendPopUp(toUser, type, data = {}) {
  const msg = {
    id: msgSeq++,
    to: toUser.toLowerCase().trim(),
    type,
    data,
    timestamp: Date.now(),
    read: false
  };

  messages.push(msg);

  // OPTIMIZATION: Only write to disk if it's NOT a 'sent' message.
  // 'sent' messages live in RAM only.
  if (type !== 'sent') {
    saveMessages();
  }

  const icon = TYPE_ICONS[type] || '   ';
  log(`${icon}sendPopUp → to:"${C.white}${msg.to}${C.green}" type:"${C.white}${type}${C.green}"`, C.green);
  return msg;
}

// ── ROUTES ───────────────────────────────────────────────────────────────────

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, count: messages.length, limit: MAX_HISTORY });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html')) });


app.post('/api/send', (req, res) => {
  const { to, type, data } = req.body || {};
  if (!to || !type) return res.status(400).json({ error: 'Missing: to, type' });
  try {
    const msg = sendPopUp(to, type, data || {});
    res.json({ ok: true, id: msg.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// HARD DELETE (Actual removal)
app.post('/api/dismiss', (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be array' });

  const startLen = messages.length;
  
  // Actually remove them from the array
  messages = messages.filter(m => !ids.includes(m.id));
  
  const deletedCount = startLen - messages.length;

  if (deletedCount > 0) {
    saveMessages(); // Sync to file
    log(`🗑  Hard Deleted ${deletedCount} messages`, C.yellow);
  }
  res.json({ ok: true, count: deletedCount });
});

app.get('/api/history', (req, res) => {
  const { user } = req.query;
  if (!user) return res.status(400).json({ error: 'Missing ?user=' });
  
  const userKey = user.toLowerCase().trim();
  const history = messages
    .filter(m => m.to === userKey) // Dismissed are already deleted, so no need to check flag
    .slice(-50); 
  
  log(`📜 History req: "${userKey}" → returned ${history.length}`, C.magenta);
  res.json({ messages: history });
});

app.get('/api/poll', (req, res) => {
  const { user } = req.query;
  if (!user) return res.status(400).json({ error: 'Missing ?user=' });
  const userKey = user.toLowerCase().trim();
  
  const newMsgs = messages.filter(m => m.to === userKey && !m.read);

  if (newMsgs.length > 0) {
    newMsgs.forEach(m => m.read = true);
    
    // We only save read status if there's something worth saving (not just 'sent' types)
    const hasSaveable = newMsgs.some(m => m.type !== 'sent');
    if (hasSaveable) {
      saveMessages();
    }
    
    log(`📬 Poll: "${userKey}" → ${newMsgs.length} new`, C.cyan);
  }
  res.json({ messages: newMsgs, serverTime: Date.now() });
});

app.listen(PORT, () => {
  logBox([
    { text: '✦  Communion Server v7', color: C.bold + C.green },
    { text: 'Optimized: No "sent" in JSON', color: C.yellow },
    { text: `Limit: ${MAX_HISTORY} | Hard Delete Active`, color: C.magenta },
    { text: `http://221.32.58.5:${PORT}`, color: C.cyan },
  ]);
});

module.exports = { sendPopUp };