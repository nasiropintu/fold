import assert from 'node:assert/strict';
import test from 'node:test';
import {
  estimatePageImage,
  formatBytes,
  MAX_EXPORT_IMAGE_EDGE,
  MAX_EXPORT_IMAGE_PAGE_PIXELS,
  parsePageRanges,
} from '../src/lib/pdfQuality.ts';

test('page ranges normalize to zero-based, sorted, unique page indices', () => {
  assert.deepEqual(parsePageRanges('5, 1-3, 2, 5', 5), [0, 1, 2, 4]);
  assert.deepEqual(parsePageRanges(' 2 - 4 ', 4), [1, 2, 3]);
});

test('page ranges reject empty, malformed, reversed, and out-of-document selections', () => {
  assert.throws(() => parsePageRanges('  ', 5), /Enter one or more/);
  assert.throws(() => parsePageRanges('1,,3', 5), /not a valid page/);
  assert.throws(() => parsePageRanges('4-2', 5), /outside this PDF/);
  assert.throws(() => parsePageRanges('0,2', 5), /outside this PDF/);
  assert.throws(() => parsePageRanges('1-6', 5), /outside this PDF/);
});

test('page image estimate preserves requested DPI when within safe output limits', () => {
  const estimate = estimatePageImage(612, 792, 300);
  assert.equal(estimate.width, 2550);
  assert.equal(estimate.height, 3301);
  assert.ok(Math.abs(estimate.effectiveDpi - 300) < 0.01);
  assert.equal(estimate.pixels, estimate.width * estimate.height);
});

test('screen, standard, and print resolutions each retain their selected DPI', () => {
  for (const dpi of [150, 220, 300]) {
    const estimate = estimatePageImage(612, 792, dpi);
    assert.ok(Math.abs(estimate.effectiveDpi - dpi) < 0.01);
    assert.ok(estimate.width >= Math.floor(612 * dpi / 72));
    assert.ok(estimate.height >= Math.floor(792 * dpi / 72));
  }
});

test('page image estimate enforces the edge and per-page pixel ceilings', () => {
  for (const [width, height, dpi] of [[612, 792, 600], [20_000, 20_000, 300], [20_000, 200, 300]]) {
    const estimate = estimatePageImage(width, height, dpi);
    assert.ok(estimate.width <= MAX_EXPORT_IMAGE_EDGE);
    assert.ok(estimate.height <= MAX_EXPORT_IMAGE_EDGE);
    assert.ok(estimate.pixels <= MAX_EXPORT_IMAGE_PAGE_PIXELS);
    assert.ok(estimate.effectiveDpi <= dpi);
  }
});

test('invalid dimensions and export resolutions fail clearly', () => {
  for (const args of [[0, 792, 300], [612, -1, 300], [612, 792, 0], [NaN, 792, 300], [612, Infinity, 300]]) {
    assert.throws(() => estimatePageImage(...args), /positive finite numbers/);
  }
});

test('file sizes use stable byte, kilobyte, and megabyte labels', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1024), '1 KB');
  assert.equal(formatBytes(1_048_576), '1.00 MB');
});
