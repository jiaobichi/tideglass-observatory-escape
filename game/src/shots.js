// Screenshot scenes (?shot=cover|keypad|dials|win): each one plays the real puzzle
// chain forward through interact()/keypadPress()/turnDial(), so every frame is a
// state a player genuinely reaches — never a mock-up.
import { interact, keypadPress, turnDial } from './puzzles.js';

export function applyShot(s, shot) {
  if (!shot) return false;
  const take = (...ids) => ids.forEach((id) => interact(s, id));
  if (shot === 'cover') {
    // Mid-game: crank used, rings read, prism found, note in hand, hint ready.
    take('drawer', 'books'); s.overlay = null;
    take('orrery', 'plant', 'lamp');
    s.seconds = 154; s.sinceProgress = 45; s.clicks = 9;
    s.message = 'Rings 4 · 7 · 2, the clock died at nine, and the lamp throws three moons. Three locks to go.';
  } else if (shot === 'keypad') {
    take('drawer', 'books'); s.overlay = null;
    take('orrery', 'teapot', 'keylock', 'keypad');
    keypadPress(s, '4'); keypadPress(s, '7');
    s.seconds = 201;
  } else if (shot === 'dials') {
    take('drawer', 'books'); s.overlay = null;
    take('orrery', 'plant', 'lamp', 'teapot', 'keylock', 'keypad');
    '4729'.split('').forEach((d) => keypadPress(s, d));
    interact(s, 'dials');
    turnDial(s, 0); // Crescent set; two moons to go
    s.seconds = 318;
  } else if (shot === 'win') {
    take('drawer', 'books'); s.overlay = null;
    take('orrery', 'plant', 'lamp', 'teapot', 'keylock', 'keypad');
    '4729'.split('').forEach((d) => keypadPress(s, d));
    interact(s, 'dials');
    turnDial(s, 0);
    turnDial(s, 1); turnDial(s, 1); turnDial(s, 1);
    turnDial(s, 2); turnDial(s, 2);
    s.seconds = 402;
    interact(s, 'door');
  } else return false;
  return true;
}
