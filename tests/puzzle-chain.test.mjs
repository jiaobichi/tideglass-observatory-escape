// Proves the room is completable: the full clue chain opens all three locks,
// and wrong codes / wrong moons are refused. Run: node --test tests/puzzle-chain.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { createState, hintReady, interact, keypadPress, locksOpen, nextHint, turnDial } from '../game/src/puzzles.js';
import { applyShot } from '../game/src/shots.js';

test('the whole chain escapes: crank, rings, code, prism, moons, key, door', () => {
  const s = createState();
  interact(s, 'door');
  assert.equal(s.escaped, false);
  interact(s, 'drawer'); interact(s, 'books'); s.overlay = null;
  assert.deepEqual(s.inventory, ['crank', 'note']);
  interact(s, 'orrery');
  assert.equal(s.orreryTurned, true);
  interact(s, 'keypad');
  '0000'.split('').forEach((d) => keypadPress(s, d));
  assert.equal(s.locks.code, false, 'wrong code refused');
  '4729'.split('').forEach((d) => keypadPress(s, d));
  assert.equal(s.locks.code, true);
  interact(s, 'plant'); interact(s, 'lamp');
  assert.equal(s.projected, true);
  interact(s, 'dials');
  turnDial(s, 0); turnDial(s, 1); turnDial(s, 1);
  assert.equal(s.locks.moons, false, 'wrong moons refused');
  turnDial(s, 1); turnDial(s, 2); turnDial(s, 2);
  assert.equal(s.locks.moons, true);
  interact(s, 'teapot'); interact(s, 'keylock');
  assert.equal(locksOpen(s), 3);
  interact(s, 'door');
  assert.equal(s.escaped, true);
  assert.equal(s.overlay, 'win');
});

test('locks refuse without their items, and hints wait for a stall', () => {
  const s = createState();
  interact(s, 'orrery'); interact(s, 'keylock'); interact(s, 'lamp');
  assert.equal(s.orreryTurned, false);
  assert.equal(s.locks.key, false);
  assert.equal(s.projected, false);
  assert.equal(hintReady(s), true, 'three failures unlock a hint');
  nextHint(s);
  assert.match(s.message, /desk/);
});

test('every screenshot scene is a reachable state', () => {
  for (const shot of ['cover', 'keypad', 'dials', 'win']) {
    const s = createState();
    assert.equal(applyShot(s, shot), true, shot);
    if (shot === 'cover') assert.ok(s.inventory.length >= 3 && s.orreryTurned);
    if (shot === 'keypad') assert.equal(s.overlay, 'keypad');
    if (shot === 'dials') assert.equal(s.overlay, 'dials');
    if (shot === 'win') assert.equal(s.escaped, true);
  }
});
