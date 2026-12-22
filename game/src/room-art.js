// The room, drawn in one frame on canvas: arched moon window, bookshelf, tide chart,
// stopped clock, orrery, desk, projector wall, and the three-lock door. Plus the
// objective bar, message line, and inventory of what you have found.
import { ITEMS, MOON_PHASES, hintReady, locksOpen, objective } from './puzzles.js';

export const W = 1280, H = 720;
export const HOTSPOTS = [
  { id: 'books', label: 'Bookshelf', x: 36, y: 120, w: 188, h: 330 },
  { id: 'chart', label: 'Tide chart', x: 244, y: 104, w: 150, h: 190 },
  { id: 'telescope', label: 'Telescope', x: 500, y: 320, w: 210, h: 190 },
  { id: 'clock', label: 'Stopped clock', x: 688, y: 102, w: 110, h: 112 },
  { id: 'lamp', label: 'Projector lamp', x: 66, y: 384, w: 104, h: 104 },
  { id: 'teapot', label: 'Teapot', x: 282, y: 400, w: 92, h: 84 },
  { id: 'drawer', label: 'Desk drawer', x: 70, y: 496, w: 300, h: 92 },
  { id: 'orrery', label: 'Orrery', x: 462, y: 300, w: 246, h: 210 },
  { id: 'plant', label: 'Fern', x: 848, y: 392, w: 112, h: 204 },
  { id: 'rug', label: 'Rug', x: 430, y: 540, w: 420, h: 56 },
  { id: 'keylock', label: 'Key lock', x: 1018, y: 226, w: 184, h: 74 },
  { id: 'keypad', label: 'Keypad lock', x: 1018, y: 314, w: 184, h: 74 },
  { id: 'dials', label: 'Moon dials', x: 1018, y: 402, w: 184, h: 84 },
  { id: 'door', label: 'Door', x: 1004, y: 92, w: 212, h: 504 },
];
export const BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 1002, y: 652, w: 82, h: 48 },
  { id: 'mute', label: 'Mute (M)', x: 1094, y: 652, w: 82, h: 48 },
  { id: 'restart', label: 'Restart (R)', x: 1186, y: 652, w: 86, h: 48 },
];
export const slotRect = (i) => ({ x: 196 + i * 104, y: 648, w: 94, h: 58 });

const INK = '#e9dfc8', GOLD = '#d6b26a', TEAL = '#2e6f73';
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, str, x, y, size = 16, color = INK, align = 'left', weight = 600) {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
const seeded = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export function drawMoon(c, cx, cy, r, phase, lit = '#f3e5bb', dark = '#24344a') {
  c.save();
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = dark; c.fill();
  c.clip();
  if (phase === 3) { c.fillStyle = lit; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
  else if (phase === 2) { c.fillStyle = lit; c.fillRect(cx, cy - r, r, r * 2); }
  else if (phase === 1) {
    c.fillStyle = lit; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = dark; c.beginPath(); c.arc(cx - r * 0.48, cy - r * 0.08, r * 0.86, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(214,178,106,.8)'; c.lineWidth = 1.6; c.stroke();
}

function drawWindow(c, t) {
  const x = 452, y = 84, w = 224, h = 292;
  c.save();
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + 90); c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  c.lineTo(x + w, y + h); c.closePath(); c.clip();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0b1e3a'); sky.addColorStop(0.62, '#173d5c'); sky.addColorStop(1, '#1d5a63');
  c.fillStyle = sky; c.fillRect(x, y - 50, w, h + 60);
  for (let i = 0; i < 70; i += 1) {
    const sx = x + seeded(i) * w, sy = y + seeded(i + 90) * 190;
    c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i));
    c.fillStyle = '#fff6d8'; c.fillRect(sx, sy, 2, 2);
  }
  c.globalAlpha = 1;
  const glow = c.createRadialGradient(612, 148, 8, 612, 148, 92);
  glow.addColorStop(0, 'rgba(243,229,187,.85)'); glow.addColorStop(1, 'rgba(243,229,187,0)');
  c.fillStyle = glow; c.fillRect(505, 45, 215, 215);
  drawMoon(c, 612, 148, 34, 3);
  c.fillStyle = '#0e2c3f'; c.fillRect(x, y + 218, w, h - 218); // the sea
  c.strokeStyle = 'rgba(243,229,187,.55)'; c.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const wy = y + 230 + i * 8, off = Math.sin(t * 1.3 + i * 1.7) * 7;
    c.beginPath(); c.moveTo(578 + off, wy); c.lineTo(648 - off, wy); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#4a3421'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 90);
  c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90); c.lineTo(x + w, y + h); c.stroke();
  c.lineWidth = 5; c.beginPath();
  c.moveTo(x + w / 2, y + 22); c.lineTo(x + w / 2, y + h);
  c.moveTo(x, y + 196); c.lineTo(x + w, y + 196); c.stroke();
  // curtains
  c.fillStyle = '#5c2e3e';
  for (const side of [0, 1]) {
    const cx0 = side ? x + w - 6 : x + 6, dir = side ? -1 : 1;
    c.beginPath(); c.moveTo(cx0, y + 26);
    c.quadraticCurveTo(cx0 + dir * 44, y + 150, cx0 + dir * 16, y + h);
    c.lineTo(cx0, y + h); c.closePath(); c.fill();
  }
}

function drawBookshelf(c, s) {
  c.fillStyle = '#3d2a1a'; rr(c, 36, 120, 188, 322, 6); c.fill();
  c.fillStyle = '#2c1e12'; rr(c, 48, 132, 164, 298, 4); c.fill();
  const palette = ['#7a3b3b', '#2e6f73', '#8a6d3b', '#44557a', '#5c4a72', '#38604a', '#96604a'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const sy = 148 + shelf * 88;
    let bx = 56;
    for (let i = 0; bx < 196; i += 1) {
      const bw = 13 + seeded(shelf * 31 + i) * 12, bh = 52 + seeded(i * 7 + shelf) * 16;
      if (shelf === 1 && i === 4) { // the hollow book, pulled out
        c.fillStyle = '#c9a24d'; rr(c, bx - 3, sy + 66 - bh - 8, bw + 6, bh + 8, 2); c.fill();
        text(c, '?', bx + bw / 2, sy + 34, 20, '#3d2a1a', 'center', 700);
      } else {
        c.fillStyle = palette[(i + shelf * 3) % palette.length];
        rr(c, bx, sy + 66 - bh, bw, bh, 2); c.fill();
        c.fillStyle = 'rgba(233,223,200,.75)'; c.fillRect(bx + 2, sy + 74 - bh, bw - 4, 3);
      }
      bx += bw + 3;
    }
    c.fillStyle = '#4a3421'; c.fillRect(48, sy + 66, 164, 9);
  }
  if (!s.bookRead) text(c, 'one book sits proud…', 130, 458, 13, 'rgba(233,223,200,.65)', 'center', 400);
}

function drawChartAndClock(c) {
  c.fillStyle = '#e4d5ae'; rr(c, 244, 104, 150, 190, 4); c.fill();
  c.strokeStyle = '#8a6d3b'; c.lineWidth = 3; rr(c, 244, 104, 150, 190, 4); c.stroke();
  text(c, 'TIDE CHART', 319, 128, 17, '#3d2a1a', 'center', 700);
  text(c, 'high water takes', 319, 152, 13, '#5c4a2a', 'center', 400);
  text(c, 'the stairs at midnight', 319, 170, 13, '#5c4a2a', 'center', 400);
  c.strokeStyle = TEAL; c.lineWidth = 2.5; c.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const px = 262 + i * 4.8, py = 208 + Math.sin(i / 3.6) * 14;
    i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
  }
  c.stroke();
  drawMoon(c, 282, 258, 15, 1); drawMoon(c, 319, 258, 15, 3); drawMoon(c, 356, 258, 15, 2);
  text(c, 'the clue, in plain sight', 319, 284, 11.5, '#7a6238', 'center', 400);
  // stopped clock: both hands up — nine
  c.beginPath(); c.arc(743, 158, 54, 0, Math.PI * 2); c.fillStyle = '#3d2a1a'; c.fill();
  c.beginPath(); c.arc(743, 158, 46, 0, Math.PI * 2); c.fillStyle = '#e9dfc8'; c.fill();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    text(c, String(i === 0 ? 12 : i), 743 + Math.sin(a) * 36, 158 - Math.cos(a) * 36, 12, '#3d2a1a', 'center', 700);
  }
  c.strokeStyle = '#3d2a1a'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(743, 158); c.lineTo(714, 158); c.stroke(); // hour hand at 9-ish… drawn to IX
  c.lineWidth = 4; c.beginPath(); c.moveTo(743, 158); c.lineTo(743, 122); c.stroke();
  c.beginPath(); c.arc(743, 158, 5, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
  text(c, 'stopped at nine', 743, 228, 13, 'rgba(233,223,200,.7)', 'center', 400);
}

function drawDesk(c, s, t) {
  c.fillStyle = '#4a3421'; rr(c, 48, 478, 344, 18, 4); c.fill();
  c.fillStyle = '#3d2a1a'; rr(c, 60, 496, 320, 100, 4); c.fill();
  c.strokeStyle = s.drawerOpen ? GOLD : '#5c452a'; c.lineWidth = 3;
  rr(c, 84, 508, 272, 72, 4); c.stroke();
  if (s.drawerOpen) { c.fillStyle = '#241708'; rr(c, 92, 516, 256, 56, 3); c.fill(); }
  c.beginPath(); c.arc(220, 544, 8, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
  text(c, 'desk drawer', 220, 572, 12.5, 'rgba(233,223,200,.6)', 'center', 400);
  // projector lamp with prism slot
  const flicker = 0.9 + Math.sin(t * 9) * 0.05;
  const glow = c.createRadialGradient(118, 430, 6, 118, 430, 130);
  glow.addColorStop(0, `rgba(255,205,120,${0.5 * flicker})`); glow.addColorStop(1, 'rgba(255,205,120,0)');
  c.fillStyle = glow; c.fillRect(-10, 300, 260, 260);
  c.fillStyle = '#2b2b33'; rr(c, 96, 452, 46, 28, 4); c.fill();
  c.fillStyle = '#c98f3d'; c.beginPath();
  c.moveTo(88, 452); c.lineTo(150, 452); c.lineTo(136, 408); c.lineTo(102, 408); c.closePath(); c.fill();
  c.beginPath(); c.arc(119, 430, 13, 0, Math.PI * 2); c.fillStyle = '#ffe9b0'; c.fill();
  if (s.projected) {
    c.save(); c.globalAlpha = 0.16; c.fillStyle = '#ffe9b0';
    c.beginPath(); c.moveTo(140, 420); c.lineTo(806, 140); c.lineTo(972, 280); c.lineTo(140, 444); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = 'rgba(8,14,24,.82)'; rr(c, 74, 378, 90, 24, 12); c.fill();
    text(c, 'prism in', 119, 390, 12.5, GOLD, 'center', 700);
  } else {
    c.fillStyle = 'rgba(8,14,24,.82)'; rr(c, 62, 378, 114, 24, 12); c.fill();
    text(c, 'empty prism slot', 119, 390, 12.5, 'rgba(233,223,200,.85)', 'center', 400);
  }
  // teapot
  c.fillStyle = '#2e6f73'; c.beginPath(); c.ellipse(328, 452, 40, 30, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(292, 446); c.quadraticCurveTo(262, 430, 268, 410); c.quadraticCurveTo(292, 424, 300, 438); c.fill();
  c.strokeStyle = '#2e6f73'; c.lineWidth = 8; c.beginPath(); c.arc(372, 450, 17, -1.1, 1.1); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(328, 420, 7, 0, Math.PI * 2); c.fill();
  text(c, 'teapot', 328, 492, 12.5, 'rgba(233,223,200,.6)', 'center', 400);
}

function drawOrreryAndTelescope(c, s, t) {
  // telescope on tripod, aimed at the window
  c.strokeStyle = '#8a6d3b'; c.lineCap = 'round'; c.lineWidth = 17;
  c.beginPath(); c.moveTo(548, 452); c.lineTo(668, 352); c.stroke();
  c.lineWidth = 21; c.beginPath(); c.moveTo(636, 378); c.lineTo(676, 344); c.stroke();
  c.strokeStyle = '#3d2a1a'; c.lineWidth = 7;
  for (const [lx, ly] of [[566, 556], [628, 556], [600, 566]]) {
    c.beginPath(); c.moveTo(600, 452); c.lineTo(lx, ly); c.stroke();
  }
  // orrery table
  c.fillStyle = '#4a3421'; rr(c, 462, 512, 246, 16, 4); c.fill();
  c.fillRect(482, 528, 14, 68); c.fillRect(674, 528, 14, 68);
  const cx = 585, cy = 412, spin = s.orreryTurned ? t * 0.25 : 0.6;
  c.strokeStyle = 'rgba(214,178,106,.85)';
  [104, 76, 48].forEach((r, i) => {
    c.lineWidth = 2.4; c.beginPath(); c.ellipse(cx, cy, r, r * 0.42, 0, 0, Math.PI * 2); c.stroke();
    const a = spin * (1 + i * 0.55) + i * 2.1;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.42;
    c.beginPath(); c.arc(px, py, 11 - i * 2, 0, Math.PI * 2);
    c.fillStyle = ['#7a9cc4', '#c98f3d', '#b4656a'][i]; c.fill();
    if (s.orreryTurned) text(c, ['4', '7', '2'][i], cx + r * 0.72, cy - r * 0.42 - 12, 19, GOLD, 'center', 700);
  });
  c.beginPath(); c.arc(cx, cy, 17, 0, Math.PI * 2); c.fillStyle = '#f3c96b'; c.fill();
  c.strokeStyle = '#8a6d3b'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(cx, cy + 16); c.lineTo(cx, 512); c.stroke();
  c.beginPath(); c.moveTo(cx + 60, 492); c.lineTo(cx + 92, 492); c.stroke(); // crank axle
  if (s.inventory.includes('crank')) {
    c.beginPath(); c.moveTo(cx + 92, 492); c.lineTo(cx + 92, 518); c.stroke();
    c.beginPath(); c.arc(cx + 92, 524, 7, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
  }
  c.fillStyle = 'rgba(8,14,24,.82)'; rr(c, cx - 92, 276, 184, 30, 15); c.fill();
  text(c, s.orreryTurned ? 'rings read 4 · 7 · 2' : 'the little heavens', cx, 291, 14, GOLD, 'center', 700);
}

function drawProjectionWall(c, s) {
  c.fillStyle = '#1d2c40'; rr(c, 806, 120, 166, 164, 6); c.fill();
  c.strokeStyle = '#4a3421'; c.lineWidth = 6; rr(c, 806, 120, 166, 164, 6); c.stroke();
  if (s.projected) {
    drawMoon(c, 838, 198, 21, 1); drawMoon(c, 889, 186, 24, 3); drawMoon(c, 940, 198, 21, 2);
    text(c, 'CRESCENT · FULL · HALF', 889, 252, 12, GOLD, 'center', 700);
    text(c, 'thrown by the lamp', 889, 140, 12.5, 'rgba(233,223,200,.75)', 'center', 400);
  } else {
    c.strokeStyle = 'rgba(233,223,200,.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(826, 248); c.quadraticCurveTo(889, 196, 952, 248); c.stroke();
    drawMoon(c, 889, 168, 20, 1, 'rgba(243,229,187,.5)', '#1d2c40');
    text(c, 'a blank wall,', 889, 222, 13, 'rgba(233,223,200,.55)', 'center', 400);
    text(c, 'waiting for light', 889, 242, 13, 'rgba(233,223,200,.55)', 'center', 400);
  }
  // fern
  c.fillStyle = '#7a4a35'; c.beginPath();
  c.moveTo(872, 512); c.lineTo(936, 512); c.lineTo(924, 592); c.lineTo(884, 592); c.closePath(); c.fill();
  c.strokeStyle = '#38604a'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    c.beginPath(); c.moveTo(904, 514);
    c.quadraticCurveTo(904 + Math.cos(a) * 44, 514 + Math.sin(a) * 62, 904 + Math.cos(a) * 66, 514 + Math.sin(a) * 92 + 26);
    c.stroke();
  }
  if (!s.inventory.includes('prism')) {
    c.fillStyle = '#bfe8ff'; c.beginPath();
    c.moveTo(888, 506); c.lineTo(902, 486); c.lineTo(916, 506); c.closePath(); c.fill();
    text(c, 'something glints', 904, 612 - 18, 12.5, 'rgba(191,232,255,.85)', 'center', 400);
  }
}

function lockPanel(c, y, title, open, drawGlyph) {
  c.fillStyle = open ? 'rgba(46,111,80,.92)' : 'rgba(24,20,28,.92)';
  rr(c, 1018, y, 184, 74, 10); c.fill();
  c.strokeStyle = open ? '#7fd6a4' : GOLD; c.lineWidth = 2.5; rr(c, 1018, y, 184, 74, 10); c.stroke();
  drawGlyph(1052, y + 37);
  text(c, title, 1084, y + 24, 16, INK, 'left', 700);
  text(c, open ? 'OPEN ✓' : 'LOCKED', 1084, y + 50, 14, open ? '#7fd6a4' : '#e08a7a', 'left', 700);
}
function drawDoor(c, s) {
  const open = s.escaped;
  c.fillStyle = '#241a30'; rr(c, 996, 84, 228, 512, 10); c.fill();
  if (open) {
    const grad = c.createLinearGradient(1004, 0, 1216, 0);
    grad.addColorStop(0, '#f3e5bb'); grad.addColorStop(1, '#7fb3c8');
    c.fillStyle = grad; rr(c, 1008, 96, 204, 500, 8); c.fill();
    drawMoon(c, 1110, 210, 44, 3, '#fff8e0', '#f3e5bb');
    text(c, 'OUT', 1110, 330, 34, '#274b5c', 'center', 700);
    return;
  }
  c.fillStyle = '#4a2f3d'; rr(c, 1008, 96, 204, 500, 8); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) { c.beginPath(); c.moveTo(1008 + i * 51, 96); c.lineTo(1008 + i * 51, 596); c.stroke(); }
  c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, 1024, 112, 172, 92, 8); c.stroke();
  text(c, 'THE DOOR', 1110, 140, 21, INK, 'center', 700);
  text(c, `${locksOpen(s)} of 3 locks open`, 1110, 168, 15, GOLD, 'center', 700);
  lockPanel(c, 226, 'KEY LOCK', s.locks.key, (x, y) => drawItemIcon(c, 'key', x, y, 1.15));
  lockPanel(c, 314, 'KEYPAD', s.locks.code, (x, y) => {
    c.fillStyle = '#101820'; rr(c, x - 17, y - 24, 34, 48, 5); c.fill();
    c.fillStyle = s.locks.code ? '#7fd6a4' : '#e08a7a';
    for (let rI = 0; rI < 3; rI += 1) for (let cI = 0; cI < 3; cI += 1) {
      c.beginPath(); c.arc(x - 9 + cI * 9, y - 12 + rI * 12, 2.6, 0, Math.PI * 2); c.fill();
    }
  });
  // moon dials panel is taller
  c.fillStyle = s.locks.moons ? 'rgba(46,111,80,.92)' : 'rgba(24,20,28,.92)';
  rr(c, 1018, 402, 184, 84, 10); c.fill();
  c.strokeStyle = s.locks.moons ? '#7fd6a4' : GOLD; c.lineWidth = 2.5; rr(c, 1018, 402, 184, 84, 10); c.stroke();
  s.dials.forEach((d, i) => drawMoon(c, 1056 + i * 54, 446, 19, d));
  text(c, 'MOON DIALS', 1110, 416, 14.5, INK, 'center', 700);
  text(c, s.locks.moons ? 'OPEN ✓' : s.dials.map((d) => MOON_PHASES[d]).join(' · '), 1110, 476, 12.5,
    s.locks.moons ? '#7fd6a4' : '#e08a7a', 'center', 700);
  text(c, locksOpen(s) === 3 ? 'click the door!' : 'key · code · moons', 1110, 540, 15, GOLD, 'center', 700);
  c.beginPath(); c.arc(1196, 540, 9, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
}

export function drawItemIcon(c, item, cx, cy, scale = 1) {
  c.save(); c.translate(cx, cy); c.scale(scale, scale); c.lineCap = 'round';
  if (item === 'key') {
    c.strokeStyle = GOLD; c.lineWidth = 5;
    c.beginPath(); c.arc(-11, 0, 9, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-3, 0); c.lineTo(20, 0); c.moveTo(14, 0); c.lineTo(14, 9); c.moveTo(20, 0); c.lineTo(20, 11); c.stroke();
  } else if (item === 'crank') {
    c.strokeStyle = '#c98f3d'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-18, 10); c.lineTo(2, 10); c.lineTo(2, -12); c.lineTo(18, -12); c.stroke();
    c.beginPath(); c.arc(18, -12, 6, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
  } else if (item === 'note') {
    c.fillStyle = '#e4d5ae'; rr(c, -14, -17, 28, 34, 2); c.fill();
    c.strokeStyle = '#7a6238'; c.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) { c.beginPath(); c.moveTo(-9, -9 + i * 7); c.lineTo(9 - (i % 2) * 5, -9 + i * 7); c.stroke(); }
  } else if (item === 'prism') {
    const grad = c.createLinearGradient(-16, 14, 16, -16);
    grad.addColorStop(0, '#7fb3c8'); grad.addColorStop(0.5, '#e8f6ff'); grad.addColorStop(1, '#c9a2e8');
    c.fillStyle = grad; c.beginPath();
    c.moveTo(0, -19); c.lineTo(17, 14); c.lineTo(-17, 14); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.6; c.stroke();
  }
  c.restore();
}

function drawBars(c, s, hoverButton, muted) {
  c.fillStyle = 'rgba(8,14,24,.94)'; c.fillRect(0, 0, W, 56);
  text(c, '✦ THE TIDEGLASS OBSERVATORY', 22, 28, 20, GOLD, 'left', 700);
  text(c, objective(s), 640, 28, 17.5, INK, 'center', 600);
  const mm = String(Math.floor(s.seconds / 60)).padStart(2, '0');
  const ss = String(Math.floor(s.seconds % 60)).padStart(2, '0');
  text(c, `⏱ ${mm}:${ss}   clicks ${s.clicks}`, 1258, 28, 15, 'rgba(233,223,200,.8)', 'right', 600);
  // message line
  c.fillStyle = 'rgba(8,14,24,.88)'; c.fillRect(0, 596, W, 44);
  text(c, s.message, 640, 618, 17.5, INK, 'center', 600);
  // inventory
  c.fillStyle = '#0d1622'; c.fillRect(0, 640, W, 80);
  text(c, 'INVENTORY', 22, 664, 15, GOLD, 'left', 700);
  text(c, 'what you have found', 22, 690, 12.5, 'rgba(233,223,200,.6)', 'left', 400);
  for (let i = 0; i < 6; i += 1) {
    const r = slotRect(i), item = s.inventory[i];
    c.fillStyle = item && s.selected === item ? 'rgba(214,178,106,.28)' : 'rgba(255,255,255,.05)';
    rr(c, r.x, r.y, r.w, r.h, 9); c.fill();
    c.strokeStyle = item ? GOLD : 'rgba(233,223,200,.22)'; c.lineWidth = item ? 2.2 : 1.4;
    rr(c, r.x, r.y, r.w, r.h, 9); c.stroke();
    if (item) {
      drawItemIcon(c, item, r.x + r.w / 2, r.y + 22, 0.95);
      text(c, ITEMS[item].name, r.x + r.w / 2, r.y + 47, 12.5, INK, 'center', 700);
    } else text(c, '·', r.x + r.w / 2, r.y + 29, 20, 'rgba(233,223,200,.3)', 'center', 400);
  }
  for (const b of BUTTONS) {
    const ready = b.id === 'hint' && hintReady(s);
    c.fillStyle = ready ? 'rgba(214,178,106,.9)' : hoverButton === b.id ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.07)';
    rr(c, b.x, b.y, b.w, b.h, 9); c.fill();
    c.strokeStyle = ready ? GOLD : 'rgba(233,223,200,.35)'; c.lineWidth = 1.6; rr(c, b.x, b.y, b.w, b.h, 9); c.stroke();
    text(c, b.id === 'mute' && muted ? 'Unmute' : b.label, b.x + b.w / 2, b.y + b.h / 2, 13.5,
      ready ? '#241a08' : INK, 'center', 700);
  }
}

/** The whole frame: room, bars, and the hovered hotspot's label. */
export function drawRoom(c, s, t, hover, hoverButton, muted) {
  const wall = c.createLinearGradient(0, 56, 0, 596);
  wall.addColorStop(0, '#22354d'); wall.addColorStop(0.7, '#1a2a3e'); wall.addColorStop(1, '#14202f');
  c.fillStyle = wall; c.fillRect(0, 56, W, 540);
  c.strokeStyle = 'rgba(233,223,200,.07)'; c.lineWidth = 2;
  for (let x = 80; x < W; x += 160) { c.beginPath(); c.moveTo(x, 56); c.lineTo(x, 500); c.stroke(); }
  c.fillStyle = '#2c2118'; c.fillRect(0, 500, W, 96); // floor
  c.strokeStyle = 'rgba(0,0,0,.45)';
  for (let i = 0; i < 7; i += 1) { c.beginPath(); c.moveTo(0, 512 + i * 14); c.lineTo(W, 512 + i * 14); c.stroke(); }
  // rug with chalk moons — the clue underfoot
  c.beginPath(); c.ellipse(640, 566, 230, 30, 0, 0, Math.PI * 2); c.fillStyle = '#4a2f3d'; c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke();
  drawMoon(c, 560, 566, 13, 1); drawMoon(c, 640, 566, 15, 3); drawMoon(c, 720, 566, 13, 2);
  drawWindow(c, t);
  drawBookshelf(c, s);
  drawChartAndClock(c);
  drawProjectionWall(c, s);
  drawDesk(c, s, t);
  drawOrreryAndTelescope(c, s, t);
  drawDoor(c, s);
  // vignette for unease
  const vig = c.createRadialGradient(640, 330, 420, 640, 330, 880);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.42)');
  c.fillStyle = vig; c.fillRect(0, 56, W, 540);
  if (hover && !s.overlay) {
    const spot = HOTSPOTS.find((h) => h.id === hover);
    if (spot) {
      c.strokeStyle = 'rgba(214,178,106,.95)'; c.lineWidth = 2.6;
      rr(c, spot.x, spot.y, spot.w, spot.h, 10); c.stroke();
      const label = `${HOTSPOTS.indexOf(spot) + 1 <= 9 ? `${HOTSPOTS.indexOf(spot) + 1} · ` : ''}${spot.label}`;
      c.font = "700 15px Georgia, serif";
      const wLabel = c.measureText(label).width + 26;
      const lx = Math.min(Math.max(spot.x + spot.w / 2 - wLabel / 2, 8), W - wLabel - 8);
      const ly = Math.max(64, spot.y - 36);
      c.fillStyle = 'rgba(8,14,24,.92)'; rr(c, lx, ly, wLabel, 28, 14); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 1.4; rr(c, lx, ly, wLabel, 28, 14); c.stroke();
      text(c, label, lx + wLabel / 2, ly + 14, 15, INK, 'center', 700);
    }
  }
  drawBars(c, s, hoverButton, muted);
}
