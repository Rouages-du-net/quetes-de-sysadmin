// Pages of section 5 (configuration files) that chapters send the player to:
// `man ssh_config` (The Jump) and `man sudoers` (shared rights, the audit…)
// must open the page, not answer "No manual entry" (found by `npm run unused`).
import { describe, expect, it } from 'vitest';
import { Shell } from '../src/engine/shell';
import { STORIES } from '../src/engine/chapters';

const chapter = (id: string) => STORIES.flatMap((h) => h.chapters).find((c) => c.id === id)!;

describe('Manual pages of configuration files', () => {
  for (const [id, page, words] of [
    ['jump', 'ssh_config', 'ProxyJump'],
    ['shared-rights', 'sudoers', 'visudo'],
  ] as const)
    it(`man ${page} opens its page in ${id}`, () => {
      const s = new Shell(chapter(id), 'en');
      const out = s.execute(`man ${page}`);
      expect(out).not.toContain('No manual entry');
      expect(out).toContain(words);
    });
});
