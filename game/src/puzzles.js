// The puzzle chain of the Tideglass Observatory, as pure state transitions.
// Three locks guard the door: a brass key, a four-digit keypad, and three moon dials.
// Clues chain in an order the room teaches: crank -> orrery rings + stopped clock -> keypad code;
// prism -> lamp projector -> moon sequence -> dials; and a key hiding where tea is poured.

export const KEYPAD_CODE = '4729'; // orrery rings read outward-in (4, 7, 2), then the hour the clock died (9)
export const MOON_PHASES = ['New', 'Crescent', 'Half', 'Full'];
export const DIAL_SOLUTION = [1, 3, 2]; // Crescent, Full, Half — what the projector throws on the wall
export const ITEMS = {
  crank: { name: 'Crank Handle', blurb: 'A brass crank. Something in here wants turning.' },
  note: { name: 'Torn Note', blurb: '“Turn the little heavens. Read the brass rings outward-in. The last digit is the hour the clock died.”' },
  prism: { name: 'Glass Prism', blurb: 'A heavy prism. It splits lamplight into pictures, perhaps.' },
  key: { name: 'Brass Key', blurb: 'Still warm from the teapot. It fits the door’s key lock.' },
};

export function createState() {
  return {
    inventory: [], selected: null,
    drawerOpen: false, bookRead: false, orreryTurned: false, projected: false,
    locks: { key: false, code: false, moons: false },
    keypadEntry: '', dials: [0, 0, 0], dialFocus: 0,
    overlay: null, // 'keypad' | 'dials' | 'note' | 'telescope' | 'win'
    message: 'The observatory door has three locks. The tide is coming in — find a way out.',
    clicks: 0, failures: 0, seconds: 0, sinceProgress: 0, hintsUsed: 0, escaped: false,
  };
}

export const locksOpen = (s) => Object.values(s.locks).filter(Boolean).length;
export const hintReady = (s) => !s.escaped && (s.sinceProgress >= 40 || s.failures >= 3);

function progress(s, message, sound = 'pickup') {
  s.message = message; s.sinceProgress = 0; s.failures = 0;
  return { sound, progressed: true };
}
function nudge(s, message, sound = 'tap') { s.message = message; return { sound }; }
function fail(s, message) { s.message = message; s.failures += 1; return { sound: 'deny' }; }
function gain(s, item) { if (!s.inventory.includes(item)) s.inventory.push(item); }
const has = (s, item) => s.inventory.includes(item);

/** One click (or Enter) on a named hotspot of the room. Returns the sound to play. */
export function interact(s, id) {
  if (s.escaped) return nudge(s, s.message);
  s.clicks += 1;
  switch (id) {
    case 'drawer':
      if (has(s, 'crank')) return nudge(s, 'The desk drawer is empty now, except for pencil shavings and sea salt.');
      s.drawerOpen = true; gain(s, 'crank');
      return progress(s, 'Inside the desk drawer: a brass Crank Handle. Taken.');
    case 'books':
      if (has(s, 'note')) return nudge(s, 'Tide tables, star atlases, and one book hollowed out to hide the note you took.');
      s.bookRead = true; gain(s, 'note'); s.overlay = 'note';
      return progress(s, 'A hollow book on the shelf hides a Torn Note. Taken — click it in your inventory to re-read it.', 'paper');
    case 'teapot':
      if (has(s, 'key')) return nudge(s, 'The teapot is empty. It still smells faintly of brass and bergamot.');
      gain(s, 'key');
      return progress(s, 'You tip the teapot. No tea — but a Brass Key slides out with a clink. Taken.', 'clink');
    case 'plant':
      if (has(s, 'prism')) return nudge(s, 'The fern is doing better than you are. It is not locked in.');
      gain(s, 'prism');
      return progress(s, 'Something glints in the fern’s soil: a Glass Prism, buried like a seed. Taken.');
    case 'orrery':
      if (s.orreryTurned) return nudge(s, 'The brass rings read outward-in: 4 · 7 · 2. The little planets hold their breath.');
      if (!has(s, 'crank')) return fail(s, 'The orrery’s axle is bare — its crank handle is missing. Search the room.');
      s.orreryTurned = true;
      return progress(s, 'The crank fits. Planets swing into line and three engraved rings settle: 4 · 7 · 2, outward-in.', 'gears');
    case 'clock':
      return nudge(s, 'The wall clock died at nine exactly, both hands pointing up like a held breath. Nine…', 'tick');
    case 'chart':
      return nudge(s, 'The tide chart is pinned in plain sight: “High water takes the stairs at midnight.” Under it, three moons are inked: crescent, full, half.', 'paper');
    case 'telescope':
      s.overlay = 'telescope';
      return nudge(s, 'Through the telescope: moonlight on black water, and the causeway already drowning.', 'tap');
    case 'lamp':
      if (s.projected) return nudge(s, 'Prism-light still throws three moons on the wall: Crescent · Full · Half.');
      if (!has(s, 'prism')) return fail(s, 'The projector lamp has an empty prism slot. Its glass is missing.');
      s.projected = true;
      return progress(s, 'The prism clicks into the lamp. Light blooms on the wall: three moons — Crescent · Full · Half.', 'chime');
    case 'rug':
      return nudge(s, 'Under the rug: chalk moons, drawn by someone who also wanted out. Crescent, full, half — the same three.', 'tap');
    case 'keylock':
      if (s.locks.key) return nudge(s, 'The key lock hangs open.');
      if (!has(s, 'key')) return fail(s, 'A heavy key lock. You need its brass key.');
      s.locks.key = true;
      return progress(s, 'The brass key turns with a deep, satisfying clunk. One lock open.', 'unlock');
    case 'keypad':
      if (s.locks.code) return nudge(s, 'The keypad lock glows green. Open.');
      s.overlay = 'keypad'; s.keypadEntry = '';
      return nudge(s, 'A four-digit keypad. Rings, then the hour…', 'beep');
    case 'dials':
      if (s.locks.moons) return nudge(s, 'The moon dials rest at Crescent · Full · Half. Open.');
      s.overlay = 'dials';
      return nudge(s, 'Three moon dials. Click a dial (or use arrow keys) to turn its moon.', 'beep');
    case 'door':
      if (locksOpen(s) < 3) return fail(s, `The door holds fast: ${locksOpen(s)} of 3 locks open. Key, code, and moons — all three.`);
      s.escaped = true; s.overlay = 'win';
      return progress(s, 'The door swings wide. Moonlight, wet stone, and the causeway — you are out.', 'win');
    default:
      return nudge(s, s.message);
  }
}

/** Keypad overlay: one digit, backspace, or clear. Auto-submits at four digits. */
export function keypadPress(s, key) {
  if (key === 'C') { s.keypadEntry = ''; return nudge(s, 'Keypad cleared.', 'beep'); }
  if (key === '⌫') { s.keypadEntry = s.keypadEntry.slice(0, -1); return nudge(s, s.message, 'beep'); }
  if (!/^[0-9]$/.test(key) || s.keypadEntry.length >= 4) return nudge(s, s.message, 'beep');
  s.keypadEntry += key;
  if (s.keypadEntry.length < 4) return nudge(s, `Keypad: ${'●'.repeat(s.keypadEntry.length)}${'○'.repeat(4 - s.keypadEntry.length)}`, 'beep');
  if (s.keypadEntry === KEYPAD_CODE) {
    s.locks.code = true; s.overlay = null;
    return progress(s, '4-7-2-9. The keypad chirps green and the second lock springs open.', 'unlock');
  }
  s.keypadEntry = '';
  return fail(s, 'Wrong code — the keypad buzzes red. Rings outward-in, then the hour the clock died.');
}

/** Moon-dial overlay: turn one dial forward; the lock springs when all three match. */
export function turnDial(s, index) {
  s.dialFocus = index;
  s.dials[index] = (s.dials[index] + 1) % MOON_PHASES.length;
  if (s.dials.every((d, i) => d === DIAL_SOLUTION[i])) {
    s.locks.moons = true; s.overlay = null;
    return progress(s, 'Crescent · Full · Half. Somewhere inside the door, the third lock lets go.', 'unlock');
  }
  return nudge(s, `Moons: ${s.dials.map((d) => MOON_PHASES[d]).join(' · ')}`, 'tick');
}

/** The next useful hint, in chain order. Only offered once the room has stalled. */
export function nextHint(s) {
  s.hintsUsed += 1; s.failures = 0; s.sinceProgress = 0;
  const hint =
    !has(s, 'crank') ? 'Hint: search the desk — drawers keep useful things.'
    : !s.orreryTurned ? 'Hint: the crank belongs to the orrery, the little brass heavens on the table.'
    : !s.locks.code ? 'Hint: keypad = orrery rings outward-in (4·7·2), then the hour the clock died.'
    : !has(s, 'prism') ? 'Hint: something glints where the fern grows.'
    : !s.projected ? 'Hint: put the prism in the projector lamp on the desk.'
    : !s.locks.moons ? 'Hint: set the door’s moon dials to the moons on the wall.'
    : !has(s, 'key') ? 'Hint: whoever locked you in hid the key where tea is poured.'
    : !s.locks.key ? 'Hint: use the brass key on the door’s key lock.'
    : 'Hint: all three locks are open — click the door.';
  s.message = hint;
  return { sound: 'chime' };
}

/** Objective line for the top bar, always naming the current goal. */
export function objective(s) {
  if (s.escaped) return 'Escaped — the tide can have the observatory.';
  const n = locksOpen(s);
  if (n === 3) return 'All three locks open. Click the door.';
  if (!has(s, 'crank') && !has(s, 'note')) return 'Search the room. Three locks guard the door.';
  if (!s.orreryTurned) return `Open the three locks (${n}/3). Something here wants turning.`;
  if (!s.locks.code) return `Open the three locks (${n}/3). Rings, then the hour…`;
  if (!s.projected) return `Open the three locks (${n}/3). Let the lamp show you the moons.`;
  if (!s.locks.moons) return `Open the three locks (${n}/3). Set the dials to the wall's moons.`;
  return `Open the three locks (${n}/3). One lock still holds.`;
}
