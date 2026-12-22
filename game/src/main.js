// Entry point: wires mouse and keyboard to the puzzle chain, runs the render loop,
// and keeps the objective, message, and inventory in step with the state.
import { ITEMS, createState, hintReady, interact, keypadPress, nextHint, turnDial } from './puzzles.js';
import { BUTTONS, HOTSPOTS, drawRoom, slotRect } from './room-art.js';
import { CLOSE_RECT, KEYPAD_KEYS, dialRect, drawOverlay, keypadKeyRect } from './overlays.js';
import { isMuted, playSound, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let state = createState();
const shot = new URLSearchParams(location.search).get('shot');
const frozen = applyShot(state, shot); // screenshot scenes hold still for the camera
let hover = null, hoverButton = null, hoverKey = null, hoverDial = null;
let last = performance.now(), announced = '';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
function toGame(event) {
  const box = canvas.getBoundingClientRect();
  return { x: (event.clientX - box.left) * (1280 / box.width), y: (event.clientY - box.top) * (720 / box.height) };
}
function hotspotAt(x, y) {
  // Locks sit on the door, so test in reverse: the smallest, topmost target wins.
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) if (inRect(x, y, HOTSPOTS[i])) return HOTSPOTS[i].id;
  return null;
}
function act(result) { if (result?.sound) playSound(result.sound); }

function pressButton(id) {
  if (id === 'restart') { state = createState(); playSound('paper'); }
  else if (id === 'mute') { toggleMute(); state.message = isMuted() ? 'Sound off. The tide is silent now.' : 'Sound on.'; }
  else if (id === 'hint') {
    if (hintReady(state)) act(nextHint(state));
    else { state.message = 'No hint yet — poke around a little longer. (Hints unlock when you stall.)'; playSound('tap'); }
  }
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGame(event);
  hover = state.overlay ? null : hotspotAt(x, y);
  hoverButton = BUTTONS.find((b) => inRect(x, y, b))?.id ?? null;
  hoverKey = state.overlay === 'keypad'
    ? KEYPAD_KEYS.find((key, i) => inRect(x, y, keypadKeyRect(i))) ?? null : null;
  hoverDial = state.overlay === 'dials'
    ? [0, 1, 2].find((i) => inRect(x, y, dialRect(i))) ?? null : null;
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const { x, y } = toGame(event);
  const button = BUTTONS.find((b) => inRect(x, y, b));
  if (button) return pressButton(button.id);
  if (state.overlay === 'win') return;
  if (state.overlay) {
    if (inRect(x, y, CLOSE_RECT)) { state.overlay = null; playSound('tap'); return; }
    if (state.overlay === 'keypad') {
      const key = KEYPAD_KEYS.find((k, i) => inRect(x, y, keypadKeyRect(i)));
      if (key) act(keypadPress(state, key));
      return;
    }
    if (state.overlay === 'dials') {
      const dial = [0, 1, 2].find((i) => inRect(x, y, dialRect(i)));
      if (dial !== undefined) act(turnDial(state, dial));
      return;
    }
    state.overlay = null; playSound('tap'); return; // note / telescope: click to step back
  }
  const slot = state.inventory.findIndex((_, i) => inRect(x, y, slotRect(i)));
  if (slot >= 0) {
    const item = state.inventory[slot];
    state.selected = state.selected === item ? null : item;
    state.message = ITEMS[item].blurb;
    if (item === 'note') state.overlay = 'note';
    playSound('paper');
    return;
  }
  const id = hotspotAt(x, y);
  if (id) act(interact(state, id));
});

canvas.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Escape' && state.overlay && state.overlay !== 'win') { state.overlay = null; playSound('tap'); return; }
  if (key === 'r' || key === 'R') return pressButton('restart');
  if (key === 'm' || key === 'M') return pressButton('mute');
  if (key === 'h' || key === 'H') return pressButton('hint');
  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(key)) act(keypadPress(state, key));
    else if (key === 'Backspace') act(keypadPress(state, '⌫'));
    else if (key === 'c' || key === 'C') act(keypadPress(state, 'C'));
    return;
  }
  if (state.overlay === 'dials') {
    if (key === 'ArrowLeft') state.dialFocus = (state.dialFocus + 2) % 3;
    else if (key === 'ArrowRight') state.dialFocus = (state.dialFocus + 1) % 3;
    else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'Enter' || key === ' ') {
      event.preventDefault(); act(turnDial(state, state.dialFocus));
    }
    return;
  }
  if (state.overlay) return;
  const number = Number.parseInt(key, 10);
  if (number >= 1 && number <= 9) {
    hover = HOTSPOTS[number - 1].id;
    act(interact(state, hover));
  }
});

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!frozen && !state.escaped) { state.seconds += dt; state.sinceProgress += dt; }
  drawRoom(ctx, state, now / 1000, hover, hoverButton, isMuted());
  drawOverlay(ctx, state, now / 1000, hoverKey, hoverDial);
  if (state.message !== announced) { announced = state.message; status.textContent = state.message; }
  requestAnimationFrame(frame);
}
canvas.focus();
requestAnimationFrame(frame);
