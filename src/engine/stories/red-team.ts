// The chapters of the story "red-team", in order: the module the game loads
// when the story is opened (see story-registry.ts). Its place among the
// stories, and what it opens after, are in chapters/index.ts.
// Its engine families load with it (see families.ts): the security family,
// for nmap (the scan of the target), and the samba family, for smbclient
// (the guest share the target really serves).
import '../families/security';
import '../families/samba';
import type { Chapter } from '../world';
import { reconnaissance, vulnerabilityResearch, exploitation, postExploitation } from '../chapters/red-team';

export const chapters: Chapter[] = [reconnaissance, vulnerabilityResearch, exploitation, postExploitation];
