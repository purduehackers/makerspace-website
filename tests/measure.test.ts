import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSTL } from '../src/lib/stl.ts';
import { measuredSize } from '../src/lib/volume.ts';

const ascii = `solid sample
facet normal 0 0 1
outer loop
vertex -25.5 -10 0
vertex 0 11 0
vertex 10.5 10 3.6e1
endloop
endfacet
endsolid sample
`;

function binary(count: number) {
  const buffer = new ArrayBuffer(84 + count * 50);
  const data = new DataView(buffer);
  new Uint8Array(buffer, 0, 5).set(new TextEncoder().encode('solid'));
  data.setUint32(80, count, true);
  for (let i = 0; i < count; i++) {
    const z = i === count - 1 ? 36 : 13;
    [-25.5, -10, 0, 0, 11, 0, 10.5, 10, z].forEach((n, j) => {
      data.setFloat32(84 + i * 50 + 12 + j * 4, n, true);
    });
  }
  return buffer;
}

test('ASCII and binary STL dimensions agree, including negative origins and chunk boundaries', async () => {
  for (const fixture of [ascii, ascii.repeat(630), binary(1), binary(1025)]) {
    const { min, max } = await parseSTL(new Blob([fixture]));
    assert.deepEqual(measuredSize(min, max), [36, 21, 36]);
  }
});

test('extents handle float noise and reject flat or unusable parts', () => {
  assert.deepEqual(measuredSize([-0.001, 0, 0], [324.9990001, 320, 1]), [325, 320, 1]);
  assert.equal(measuredSize([1, 2, 3], [1, 4, 5]), null);
  assert.equal(measuredSize([0, 0, 0], [100001, 4, 5]), null);
  assert.equal(measuredSize([0, 0, 0], [NaN, 4, 5]), null);
});

test('truncated files, invalid facets and non-finite coordinates fail before display', async () => {
  const bad = binary(1);
  new DataView(bad).setFloat32(96, Infinity, true);
  for (const fixture of [
    '',
    'bad data',
    ascii.slice(0, -18),
    ascii.replace('vertex', 'edge'),
    bad,
    binary(1).slice(0, -1),
  ]) {
    await assert.rejects(parseSTL(new Blob([fixture])));
  }
});
