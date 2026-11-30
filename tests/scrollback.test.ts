// The terminal's scrollback (src/engine/scrollback.ts): the log keeps its
// last lines, so a long session doesn't grow the page without end.

import { describe, it, expect } from 'vitest';
import { blocksToDrop, SCROLLBACK_LINES } from '../src/engine/scrollback';

describe('blocksToDrop', () => {
  it('keeps everything while the log holds fewer lines than the scrollback', () => {
    expect(blocksToDrop([])).toBe(0);
    expect(blocksToDrop([1, 2, 3], 6)).toBe(0);
  });
  it('drops the oldest blocks, whole, until the rest fits', () => {
    expect(blocksToDrop([1, 2, 3], 5)).toBe(1);
    expect(blocksToDrop([4, 1, 1, 1], 3)).toBe(1);
    expect(blocksToDrop([1, 1, 1, 1, 1], 2)).toBe(3);
  });
  it('always keeps the last block, even larger than the scrollback', () => {
    expect(blocksToDrop([3, 50], 10)).toBe(1);
    expect(blocksToDrop([50], 10)).toBe(0);
  });
  it('holds a whole output of 2,000 lines (the cut of a single output) and more', () => {
    expect(SCROLLBACK_LINES).toBeGreaterThan(2000);
    const session = Array.from({ length: 1000 }, (_, i) => (i % 2 ? 1 : 40));
    const drop = blocksToDrop(session);
    expect(session.slice(drop).reduce((a, n) => a + n, 0)).toBeLessThanOrEqual(SCROLLBACK_LINES);
    expect(session.slice(drop - 1).reduce((a, n) => a + n, 0)).toBeGreaterThan(SCROLLBACK_LINES);
  });
});
