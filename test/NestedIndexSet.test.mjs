import assert from 'node:assert/strict';
import { test } from 'node:test';
import NestedIndexSet from '../lib/NestedIndexSet.js';

const root = () => NestedIndexSet.fromRange(-2147483648, 2147483647);

// small deterministic random numbers, so a failure can be repeated
function random(seed) {
    return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
}

function count(fn) {
    for (let i = 0; i < 100000; i++) {
        try { fn(); } catch (e) { assert.ok(e instanceof RangeError); return i; }
    }
    assert.fail('never ran out of room');
}

test('root sits at the middle of its range', () => {
    assert.equal(root().index, 0);
});

test('two layers above the same one are different', () => {
    const page = root();
    const header = page.above();
    const menu = page.above();
    assert.notEqual(header.index, menu.index);
    assert.ok(header.index > page.index && menu.index > page.index);
});

test('below sits between a layer and its parent', () => {
    const page = root();
    const menu = page.above();
    const modal = menu.below();
    assert.ok(page.index < modal.index && modal.index < menu.index);
});

test('random trees: always unique, always on the right side', () => {
    const next = random(1);
    for (let tree = 0; tree < 2000; tree++) {
        const all = [root()];
        for (let i = 0; i < 40; i++) {
            const parent = all[Math.floor(next() * all.length)];
            const up = next() < 0.5;
            const child = up ? parent.above() : parent.below();
            assert.ok(up ? child.index > parent.index : child.index < parent.index);
            assert.ok(child.min >= parent.min && child.max <= parent.max);
            all.push(child);
        }
        assert.equal(new Set(all.map((s) => s.index)).size, all.length);
    }
});

test('small ranges are unique until they run out', () => {
    for (let max = 2; max < 60; max++) {
        const page = NestedIndexSet.fromRange(0, max);
        const seen = [page.index];
        count(() => seen.push(page.above().index));
        count(() => seen.push(page.below().index));
        assert.equal(new Set(seen).size, seen.length);
        assert.ok(seen.every((i) => i > 0 && i < max));
    }
});

test('room to grow', () => {
    let set = root();
    const depth = count(() => { set = set.above(); });
    const page = root();
    const siblings = count(() => page.above());
    assert.ok(depth >= 15);
    assert.ok(siblings >= 10000);
});

test('rejects ranges CSS could not use', () => {
    for (const args of [[0, NaN, 1], [-Infinity, 0, Infinity], [0, 1.5, 3], [0, 0, 1], [0, 2, 1]]) {
        assert.throws(() => new NestedIndexSet(...args), RangeError);
    }
    assert.throws(() => NestedIndexSet.fromRange(0), RangeError);
});
