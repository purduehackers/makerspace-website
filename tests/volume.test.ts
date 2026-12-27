import test from 'node:test';
import assert from 'node:assert/strict';
import { modes } from '../src/data/equipment.ts';
import { drawing, rotate, within, type Size } from '../src/lib/volume.ts';

test('the usable width depends on the selected nozzles, not the combined range', () => {
  const matching = (part: Size) => modes.filter(({ size }) => within(part, size));
  assert.equal(matching([250, 220, 270]).length, 3);
  assert.equal(matching([250, 221, 270]).length, 2);
  assert.equal(matching([300, 320, 325]).length, 2);
  assert.deepEqual(matching([308, 200, 100]), [modes[0]]);
  assert.deepEqual(matching([325, 320, 325]), [modes[0]]);
  assert.deepEqual(matching([320, 325, 325]), []);
  for (const width of [325.001, 326, 350, 0, -1, NaN, Infinity]) {
    assert.deepEqual(matching([width, 100, 100]), []);
  }
  for (const { size } of modes) {
    assert.equal(within(size, size), true);
    assert.equal(within([1, size[1] + 0.01, 1], size), false);
    assert.equal(within([1, 1, size[2] + 0.01], size), false);
  }
});

test('a quarter turn swaps width and depth and leaves height alone', () => {
  const part: Size = [320, 325, 40];
  assert.equal(within(part, modes[0].size), false);
  assert.deepEqual(rotate(part), [325, 320, 40]);
  assert.equal(within(rotate(part), modes[0].size), true);
  assert.deepEqual(rotate(rotate(part)), part);
  assert.equal(within(rotate([10, 10, 326]), modes[0].size), false);
});

test('the bed and the part always share a scale inside the SVG viewport', () => {
  const parts: Size[] = [
    [0.001, 0.001, 0.001],
    [126, 86, 32],
    [900, 3, 7],
    [10, 1, 500],
    [100000, 100000, 100000],
  ];
  for (const { size } of modes) {
    for (const part of [...parts, size]) {
      for (const d of Object.values(drawing(part, size))) {
        assert.match(d, /^M[LMZ0-9.,]+$/);
        for (const n of d.match(/[\d.]+/g)!) {
          assert.ok(Number(n) > 0 && Number(n) < 630, d);
        }
      }
    }
    const exact = drawing(size, size);
    assert.ok(exact.front.startsWith(exact.top));
    assert.equal(drawing([20, 40, 10], size).bed, exact.bed);
  }
});
