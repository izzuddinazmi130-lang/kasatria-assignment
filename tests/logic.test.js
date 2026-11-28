import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMoney, netWorthBand, rowsToPeople } from '../js/data.js';
import { tablePositions, spherePositions, doubleHelixPositions, gridPositions } from '../js/layouts.js';

test('parseMoney handles sheet formatting', () => {
  assert.equal(parseMoney('$251,260.80'), 251260.8);
  assert.equal(parseMoney(' 60393.6 '), 60393.6);
});

test('colour bands: red < 100K, orange from 100K to 200K, green > 200K', () => {
  assert.equal(netWorthBand(99999.99), 'low');
  assert.equal(netWorthBand(100000), 'mid');
  assert.equal(netWorthBand(200000), 'mid');
  assert.equal(netWorthBand(200000.01), 'high');
});

test('rows are matched by header name, even with stray spaces', () => {
  const [p] = rowsToPeople([
    ['Name', 'Photo', 'Age', 'Country', 'Interest', ' Net Worth '],
    ['A', 'u', '25', 'MY', 'Hiking', '$1,000.00'],
    [],
  ]);
  assert.deepEqual(p, { name: 'A', photo: 'u', age: '25', country: 'MY', interest: 'Hiking', netWorthText: '$1,000.00', netWorth: 1000 });
});

test('missing column is reported by name', () => {
  assert.throws(() => rowsToPeople([['Name'], ['A']]), /photo/i);
});

const distinct = (list, axis) => new Set(list.map((p) => p[axis])).size;

test('table is 20 wide and 10 high', () => {
  const p = tablePositions(200);
  assert.equal(distinct(p, 'x'), 20);
  assert.equal(distinct(p, 'y'), 10);
});

test('grid is 5 x 4 x 10 with no overlaps', () => {
  const p = gridPositions(200);
  assert.deepEqual(['x', 'y', 'z'].map((a) => distinct(p, a)), [5, 4, 10]);
  assert.equal(new Set(p.map((v) => `${v.x},${v.y},${v.z}`)).size, 200);
});

test('helix has two strands on opposite sides', () => {
  const p = doubleHelixPositions(200);
  for (let i = 0; i < 200; i += 2) {
    assert.equal(p[i].y, p[i + 1].y);
    assert.ok(Math.abs(p[i].x + p[i + 1].x) < 1e-6);
    assert.ok(Math.abs(p[i].z + p[i + 1].z) < 1e-6);
  }
});

test('sphere points all sit at the same radius', () => {
  for (const v of spherePositions(200)) assert.ok(Math.abs(Math.hypot(v.x, v.y, v.z) - 800) < 1e-6);
});
