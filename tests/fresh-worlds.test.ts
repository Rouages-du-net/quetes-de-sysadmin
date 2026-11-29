// Each game builds its own world: two fresh games of a chapter share no file
// or directory object. A module-level f(…) put into createWorld as is would
// be shared: an edit (nano, echo >) would outlive "Restart this chapter" and
// reach every other chapter that uses it (as /etc/sysctl.d/90-router.conf
// once did in The Hive).
import { describe, expect, it } from 'vitest';
import { STORIES } from '../src/engine/chapters';
import { Shell } from '../src/engine/shell';
import type { Node } from '../src/engine/world';

/** The paths of the nodes that are the same object in both trees. */
function shared(a: Node, b: Node, path: string, out: string[]) {
  if (a === b) {
    if (!Object.isFrozen(a)) out.push(path || '/');
    return;
  }
  if (a.type !== 'directory' || b.type !== 'directory') return;
  for (const [name, child] of Object.entries(a.children)) {
    const other = b.children[name];
    if (other) shared(child, other, `${path}/${name}`, out);
  }
}

describe('Fresh worlds', () => {
  it('two fresh games of a chapter share no node of their tree', () => {
    const found: string[] = [];
    for (const story of STORIES)
      for (const chapter of story.chapters) {
        const paths: string[] = [];
        shared(new Shell(chapter, 'en').root, new Shell(chapter, 'en').root, '', paths);
        if (paths.length) found.push(`${story.id}/${chapter.id}: ${paths.join(' ')}`);
      }
    expect(found).toEqual([]);
  });

  it("The Hive's routing file, edited, comes back on a restart and in the next chapter", () => {
    const hive = STORIES.find((s) => s.id === 'hive')!;
    const dmz = hive.chapters.find((c) => c.id === 'dmz')!;
    const annex = hive.chapters.find((c) => c.id === 'annex')!;
    const a = new Shell(dmz, 'en');
    const file = a.find('/etc/sysctl.d/90-router.conf');
    expect(file?.type).toBe('file');
    if (file?.type === 'file') file.content = 'net.ipv4.ip_forward = 0';
    for (const c of [dmz, annex]) {
      const b = new Shell(c, 'en').find('/etc/sysctl.d/90-router.conf');
      expect(b?.type === 'file' && b.content).toBe('net.ipv4.ip_forward = 1');
    }
  });
});
