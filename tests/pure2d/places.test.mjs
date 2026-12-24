// Pure tests for the open-world 2D places library. Imports ONLY the new
// pure2d modules — no existing repo code is executed.
// Run: node --test tests/pure2d/places.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PLACES, getPlace, placesByCategory, registerPlace, unregisterPlace,
  placeFrame, placeCategories, TIMES_OF_DAY,
} from '../../src/pure2d/places.js';
import { placeDrawSpec, drawPlace } from '../../src/pure2d/placeRender.js';

// The task brief said "60" but listed 68 ids — every listed id is preloaded.
const REQUIRED_IDS = [
  'city-street', 'market', 'mall', 'metro', 'airport', 'railway-station', 'bus-stop',
  'park', 'garden', 'beach-shack', 'rooftop', 'balcony', 'kitchen', 'bathroom-mirror',
  'bedroom', 'living-room', 'office-cabin', 'meeting-room', 'classroom', 'college-corridor',
  'library-aisle', 'cafe-counter', 'restaurant', 'dhaba', 'tea-stall', 'club', 'concert',
  'wedding-hall', 'mandir', 'mosque-exterior', 'church', 'hospital-corridor', 'gym',
  'salon', 'barber', 'auto-rickshaw', 'car-interior', 'bike-ride', 'train-compartment',
  'flight-cabin', 'village', 'farm', 'mountain', 'riverbank', 'waterfall', 'desert', 'snow',
  'rain-street', 'night-bazaar', 'mela', 'cricket-ground', 'stadium', 'cinema',
  'gaming-room', 'studio', 'courtroom', 'police-station-exterior', 'press-conference',
  'parliament-hall', 'palace', 'fort', 'haveli', 'apartment-corridor', 'lift', 'staircase',
  'terrace-party', 'poolside', 'yacht-deck',
];

test('all listed places are preloaded, unique, and complete', () => {
  assert.equal(REQUIRED_IDS.length, 68);
  assert.equal(PLACES.length, 68);
  assert.equal(new Set(PLACES.map((p) => p.id)).size, 68);
  for (const id of REQUIRED_IDS) assert.ok(getPlace(id), `missing ${id}`);

  for (const p of PLACES) {
    assert.ok(p.name && p.category && p.signText, p.id);
    for (const t of TIMES_OF_DAY) {
      for (const role of ['sky', 'wall', 'floor', 'accent', 'foliage', 'glow', 'ink', 'paper']) {
        assert.ok(p.palette[t][role], `${p.id} palette ${t}.${role}`);
      }
    }
    assert.notEqual(p.palette.day.sky, p.palette.night.sky, `${p.id} day/night differ`);
    // Detailed layered backgrounds — never plain.
    assert.ok(p.layers.bg.length >= 6, `${p.id} bg ${p.layers.bg.length}`);
    assert.ok(p.layers.mg.length >= 6, `${p.id} mg ${p.layers.mg.length}`);
    assert.ok(p.layers.fg.length >= 4, `${p.id} fg ${p.layers.fg.length}`);
    for (const layer of ['bg', 'mg', 'fg']) {
      for (const el of p.layers[layer]) {
        assert.equal(el.layer, layer);
        assert.ok(el.kind && el.shape && el.fillRole && el.detail, `${p.id} ${el.id}`);
        assert.ok(el.w > 0 && el.h > 0);
      }
    }
    assert.ok(p.propAnchors.length >= 8, `${p.id} propAnchors`);
    assert.ok(p.propAnchors.some((a) => a.holdable), `${p.id} holdable anchor`);
    assert.ok(p.floorLine.y > 700 && p.floorLine.y < 950, `${p.id} floorLine`);
    const s = p.safeActingArea;
    assert.ok(s.x >= 0 && s.x + s.w <= 1000 && s.w >= 300 && s.h >= 280, `${p.id} safeActingArea`);
    assert.ok(p.ambientLife.length >= 4, `${p.id} ambientLife`);
    assert.ok(p.weatherVariants.length >= 2, `${p.id} weatherVariants`);
    assert.ok(p.parallax.bg < p.parallax.mg && p.parallax.mg <= p.parallax.fg, `${p.id} parallax`);
    assert.ok(p.scrollWidth >= 1000, `${p.id} scrollWidth`);
    assert.ok(p.connections.length >= 3, `${p.id} connections`);
    for (const c of p.connections) {
      assert.ok(getPlace(c.to), `${p.id} -> unknown ${c.to}`);
      assert.notEqual(c.to, p.id);
      assert.ok(c.via && c.direction && c.exit, `${p.id} connection shape`);
    }
  }
});

test('walk scenes scroll; interiors are static; categories group places', () => {
  assert.ok(getPlace('city-street').walkable && getPlace('city-street').scrollWidth > 2000);
  assert.ok(getPlace('college-corridor').walkable);
  assert.equal(getPlace('bedroom').scrollWidth, 1000);
  assert.equal(getPlace('lift').walkable, false);
  const grouped = placesByCategory();
  assert.equal(Object.values(grouped).flat().length, 68);
  assert.ok(placesByCategory('food').map((p) => p.id).includes('cafe-counter'));
  assert.ok(placesByCategory('sacred').length === 3);
  assert.ok(placeCategories().length >= 10);
});

test('religious places are exterior-only and respectful', () => {
  for (const id of ['mandir', 'mosque-exterior', 'church']) {
    const p = getPlace(id);
    assert.equal(p.indoor, false, id);
    assert.equal(p.respectful.exteriorOnly, true, id);
    assert.equal(p.respectful.noCaricature, true, id);
    assert.equal(p.respectful.noDeityFigures, true, id);
    assert.equal(p.respectful.noFakeSacredScript, true, id);
    const kinds = [...p.layers.bg, ...p.layers.mg, ...p.layers.fg].map((e) => e.kind).join(' ');
    assert.doesNotMatch(kinds, /idol|deity|priest-caricature|calligraphy/);
  }
});

test('getPlace resolves ids, names, aliases and fuzzy queries', () => {
  assert.equal(getPlace('cafe-counter').id, 'cafe-counter');
  assert.equal(getPlace('Cafe Counter').id, 'cafe-counter');
  assert.equal(getPlace('cafe').id, 'cafe-counter');
  assert.equal(getPlace('railway station').id, 'railway-station');
  assert.equal(getPlace('temple').id, 'mandir');
  assert.equal(getPlace('masjid').id, 'mosque-exterior');
  assert.equal(getPlace('auto').id, 'auto-rickshaw');
  assert.equal(getPlace('police station').id, 'police-station-exterior');
  assert.equal(getPlace('zzzz-not-a-place'), null);
  assert.equal(getPlace(''), null);
});

test('placeFrame is deterministic with parallax, ambient and weather states', () => {
  const a = placeFrame('city-street', 1.25, { timeOfDay: 'evening', weather: 'rain', scrollX: 600 });
  const b = placeFrame('city-street', 1.25, { timeOfDay: 'evening', weather: 'rain', scrollX: 600 });
  assert.deepEqual(a, b);
  assert.equal(a.timeOfDay, 'evening');
  assert.ok(Math.abs(a.parallax.fg) > Math.abs(a.parallax.mg));
  assert.ok(Math.abs(a.parallax.mg) > Math.abs(a.parallax.bg));
  assert.ok(a.drawList.length >= 20);
  assert.ok(a.layers.fg.some((e) => e.kind === 'rain-streaks'), 'rain particles present');
  assert.ok(a.ambient.length >= 4 && a.ambient.every((c) => c.phase >= 0 && c.phase < 1));
  assert.ok(a.exits.length >= 3 && a.exits[0].targetName);
  // Scroll clamps to the world; unknown time/weather fall back safely.
  const clamped = placeFrame('bedroom', 0, { scrollX: 99999, timeOfDay: 'dusk', weather: 'hail' });
  assert.equal(clamped.scrollX, 0);
  assert.equal(clamped.timeOfDay, 'evening');
  assert.equal(clamped.weather, 'clear');
  // Night palette + light wash differ from day.
  const night = placeFrame('night-bazaar', 0, { timeOfDay: 'night' });
  const day = placeFrame('night-bazaar', 0, { timeOfDay: 'day' });
  assert.notEqual(night.palette.sky, day.palette.sky);
  assert.ok(night.layers.fg.some((e) => e.kind === 'light-wash'));
  assert.throws(() => placeFrame('nope-place', 0), /unknown place/);
});

test('registerPlace auto-wires a new place into the world (and unregisters)', () => {
  const before = PLACES.length;
  const p = registerPlace({
    id: 'food-truck', name: 'Food Truck', category: 'food', sign: 'FOOD TRUCK',
    b: 'skyline string-lights', m: 'food-truck-counter menu-board bench-row',
    f: 'crate-stack steam-wisp', p: 'burger-plate phone', connections: ['city-street'],
  });
  try {
    assert.equal(PLACES.length, before + 1);
    assert.ok(p.layers.bg.length >= 6 && p.layers.mg.length >= 6 && p.layers.fg.length >= 4);
    assert.ok(p.connections.some((c) => c.to === 'city-street'));
    assert.ok(p.connections.length >= 3, 'same-category neighbours auto-wired');
    assert.ok(getPlace('city-street').connections.some((c) => c.to === 'food-truck'),
      'reciprocal link added');
    assert.equal(getPlace('food truck').id, 'food-truck');
    assert.ok(placeFrame('food-truck', 0.5, {}).drawList.length >= 15);
    assert.throws(() => registerPlace({ id: 'food-truck', category: 'food' }), /already exists/);
  } finally {
    assert.equal(unregisterPlace('food-truck'), true);
  }
  assert.equal(PLACES.length, before);
  assert.ok(!getPlace('city-street').connections.some((c) => c.to === 'food-truck'));
});

test('placeRender produces a deterministic canvas draw spec and replays it', () => {
  const spec = placeDrawSpec('cafe-counter', 2, { timeOfDay: 'evening', weather: 'window-rain' });
  const again = placeDrawSpec('cafe-counter', 2, { timeOfDay: 'evening', weather: 'window-rain' });
  assert.deepEqual(spec.ops, again.ops);
  assert.equal(spec.width, 1080);
  assert.equal(spec.height, 1920);
  assert.ok(spec.ops.length > 300, `ops ${spec.ops.length}`);
  const kinds = new Set(spec.ops.map((o) => o.op));
  for (const op of ['rect', 'roundRect', 'circle', 'ellipse', 'line', 'text']) {
    assert.ok(kinds.has(op), `missing op ${op}`);
  }
  assert.ok(spec.ops.some((o) => o.op === 'text' && o.text === 'CAFÉ AROMA'), 'sign text drawn');
  assert.ok(spec.ops.some((o) => o.kind === 'paper-grain'), 'paper grain present');
  assert.ok(spec.ops.some((o) => String(o.kind).endsWith('cel-shadow')), 'cel shadows present');
  assert.ok(spec.ops.every((o) => Number.isFinite(o.x ?? o.x1 ?? 0)));

  // Replay onto a recording fake ctx — no DOM needed.
  const calls = [];
  const ctx = new Proxy({}, {
    get: (_, prop) => (typeof prop === 'string' && !(prop in Object.prototype)
      ? (...args) => calls.push([prop, ...args]) : undefined),
    set: () => true,
  });
  const drawn = drawPlace(ctx, 'mandir', 0, { timeOfDay: 'day' });
  assert.ok(drawn.ops.length > 100);
  assert.ok(calls.some(([m]) => m === 'fillRect'));
  assert.ok(calls.some(([m]) => m === 'arc'));
  assert.ok(calls.some(([m]) => m === 'fillText'));
});
