// The terminal's scrollback: like a real terminal (GNOME Terminal keeps
// 10,000 lines by default), the log keeps only its last lines, so that a
// long session on a phone doesn't slow every command and keystroke down
// with an ever-growing page. A single output is already cut at its last
// 2,000 lines (output.ts): the scrollback always holds the last output
// whole. No DOM here: the interface gives each block's line count.

/** The lines the log keeps, at most (older blocks go, whole). */
export const SCROLLBACK_LINES = 10_000;

/**
 * How many blocks to drop from the start of the log so that the rest holds
 * at most `max` lines; the last block always stays, whatever its size.
 */
export function blocksToDrop(lines: readonly number[], max = SCROLLBACK_LINES): number {
  let total = lines.reduce((a, n) => a + n, 0);
  let drop = 0;
  while (total > max && drop < lines.length - 1) total -= lines[drop++];
  return drop;
}
