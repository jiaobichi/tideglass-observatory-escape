// Close-up overlays: the keypad, the moon dials, the torn note, the telescope, and escape.
import { ITEMS, MOON_PHASES } from './puzzles.js';
import { drawMoon, rr } from './room-art.js';

export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
export const keypadKeyRect = (i) => ({ x: 520 + (i % 3) * 86, y: 306 + Math.floor(i / 3) * 62, w: 74, h: 50 });
export const dialRect = (i) => ({ x: 452 + i * 140, y: 300, w: 116, h: 150 });
export const CLOSE_RECT = { x: 852, y: 128, w: 44, h: 44 };

function text(c, str, x, y, size = 17, color = '#e9dfc8', align = 'center', weight = 600) {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
function panel(c, title, subtitle) {
  c.fillStyle = 'rgba(4,8,14,.72)'; c.fillRect(0, 0, 1280, 720);
  c.fillStyle = '#16233a'; rr(c, 384, 118, 512, 484, 18); c.fill();
  c.strokeStyle = '#d6b26a'; c.lineWidth = 2.6; rr(c, 384, 118, 512, 484, 18); c.stroke();
  text(c, title, 640, 160, 27, '#d6b26a', 'center', 700);
  if (subtitle) text(c, subtitle, 640, 196, 16, 'rgba(233,223,200,.85)');
  c.fillStyle = 'rgba(255,255,255,.08)'; rr(c, CLOSE_RECT.x, CLOSE_RECT.y, 44, 44, 10); c.fill();
  text(c, '✕', CLOSE_RECT.x + 22, CLOSE_RECT.y + 23, 19, '#e9dfc8', 'center', 700);
  text(c, 'Esc to step back', 640, 578, 13.5, 'rgba(233,223,200,.55)');
}

function drawKeypad(c, s, hoverKey) {
  panel(c, 'KEYPAD LOCK', 'Four digits: the orrery rings outward-in, then the hour the clock died.');
  c.fillStyle = '#0a1018'; rr(c, 520, 226, 240, 64, 10); c.fill();
  c.strokeStyle = '#2e6f73'; c.lineWidth = 2; rr(c, 520, 226, 240, 64, 10); c.stroke();
  const shown = s.keypadEntry.padEnd(4, '·').split('').join('  ');
  text(c, shown, 640, 259, 34, '#9fe8c8', 'center', 700);
  KEYPAD_KEYS.forEach((key, i) => {
    const r = keypadKeyRect(i);
    c.fillStyle = hoverKey === key ? 'rgba(214,178,106,.85)' : 'rgba(255,255,255,.09)';
    rr(c, r.x, r.y, r.w, r.h, 10); c.fill();
    c.strokeStyle = 'rgba(214,178,106,.6)'; c.lineWidth = 1.6; rr(c, r.x, r.y, r.w, r.h, 10); c.stroke();
    text(c, key, r.x + r.w / 2, r.y + r.h / 2, 24, hoverKey === key ? '#241a08' : '#e9dfc8', 'center', 700);
  });
}

function drawDials(c, s, hoverDial) {
  panel(c, 'MOON DIALS', 'Turn each dial to the moons the lamp throws on the wall. Arrow keys work too.');
  s.dials.forEach((phase, i) => {
    const r = dialRect(i);
    c.fillStyle = hoverDial === i || s.dialFocus === i ? 'rgba(214,178,106,.22)' : 'rgba(255,255,255,.06)';
    rr(c, r.x, r.y, r.w, r.h, 14); c.fill();
    c.strokeStyle = s.dialFocus === i ? '#d6b26a' : 'rgba(233,223,200,.35)';
    c.lineWidth = s.dialFocus === i ? 3 : 1.6; rr(c, r.x, r.y, r.w, r.h, 14); c.stroke();
    drawMoon(c, r.x + r.w / 2, r.y + 62, 40, phase);
    text(c, MOON_PHASES[phase].toUpperCase(), r.x + r.w / 2, r.y + 126, 16, '#e9dfc8', 'center', 700);
    text(c, '↻', r.x + r.w - 16, r.y + 20, 19, '#d6b26a', 'center', 700);
  });
  text(c, `Now: ${s.dials.map((d) => MOON_PHASES[d]).join('  ·  ')}`, 640, 500, 18, '#d6b26a', 'center', 700);
}

function drawNote(c) {
  panel(c, 'THE TORN NOTE', 'Found inside a hollow book.');
  c.fillStyle = '#e4d5ae'; rr(c, 462, 240, 356, 240, 6); c.fill();
  c.save(); c.translate(640, 360); c.rotate(-0.02);
  const lines = ['Turn the little heavens.', 'Read the brass rings', 'outward-in.', '', 'The last digit is the hour', 'the clock died.', '', '— M.'];
  lines.forEach((line, i) => text(c, line, 0, -92 + i * 27, 21, '#4a3a20', 'center', 600));
  c.restore();
}

function drawTelescope(c, t) {
  panel(c, 'THROUGH THE TELESCOPE', 'The causeway is drowning. Midnight is not a suggestion.');
  c.save();
  c.beginPath(); c.arc(640, 378, 158, 0, Math.PI * 2); c.clip();
  const sky = c.createLinearGradient(0, 220, 0, 536);
  sky.addColorStop(0, '#0b1e3a'); sky.addColorStop(1, '#1d5a63');
  c.fillStyle = sky; c.fillRect(482, 220, 316, 316);
  drawMoon(c, 716, 292, 42, 3);
  c.fillStyle = '#0e2c3f'; c.fillRect(482, 408, 316, 128);
  c.strokeStyle = 'rgba(243,229,187,.6)'; c.lineWidth = 2.4;
  for (let i = 0; i < 8; i += 1) {
    const off = Math.sin(t * 1.4 + i * 1.9) * 10;
    c.beginPath(); c.moveTo(664 + off, 424 + i * 13); c.lineTo(770 - off, 424 + i * 13); c.stroke();
  }
  c.fillStyle = '#3a3f4a'; c.beginPath(); // the causeway, going under
  c.moveTo(482, 486); c.lineTo(700, 438); c.lineTo(724, 452); c.lineTo(482, 512); c.closePath(); c.fill();
  c.restore();
  c.beginPath(); c.arc(640, 378, 158, 0, Math.PI * 2);
  c.strokeStyle = '#d6b26a'; c.lineWidth = 5; c.stroke();
}

function drawWin(c, s) {
  c.fillStyle = 'rgba(4,8,14,.55)'; c.fillRect(0, 0, 1280, 720);
  c.fillStyle = 'rgba(22,35,58,.96)'; rr(c, 340, 150, 600, 420, 20); c.fill();
  c.strokeStyle = '#d6b26a'; c.lineWidth = 3; rr(c, 340, 150, 600, 420, 20); c.stroke();
  drawMoon(c, 640, 238, 40, 3);
  text(c, 'YOU ESCAPED', 640, 316, 42, '#d6b26a', 'center', 700);
  text(c, 'Key, code, and moons — the observatory lets you go', 640, 362, 18);
  text(c, 'with wet shoes and a story nobody will believe.', 640, 390, 18);
  const mm = String(Math.floor(s.seconds / 60)).padStart(2, '0');
  const ss = String(Math.floor(s.seconds % 60)).padStart(2, '0');
  text(c, `Time ${mm}:${ss}   ·   Clicks ${s.clicks}   ·   Hints ${s.hintsUsed}`, 640, 442, 18, '#9fe8c8', 'center', 700);
  text(c, `Found: ${s.inventory.map((i) => ITEMS[i].name).join(' · ') || 'nothing'}`, 640, 480, 15, 'rgba(233,223,200,.85)');
  text(c, 'Press R or click Restart to be locked in again.', 640, 528, 15, 'rgba(233,223,200,.65)');
}

/** Draw whichever close-up is open; hoverKey/hoverDial highlight the control under the mouse. */
export function drawOverlay(c, s, t, hoverKey = null, hoverDial = null) {
  if (!s.overlay) return;
  if (s.overlay === 'keypad') drawKeypad(c, s, hoverKey);
  else if (s.overlay === 'dials') drawDials(c, s, hoverDial);
  else if (s.overlay === 'note') drawNote(c);
  else if (s.overlay === 'telescope') drawTelescope(c, t);
  else if (s.overlay === 'win') drawWin(c, s);
}
