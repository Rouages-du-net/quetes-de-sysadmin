// The chapters of the story "ghost-net", in order: the module the game
// loads when the story is opened (see story-registry.ts). Its place among
// the stories, and what it opens after, are in chapters/index.ts.
import type { Chapter } from '../world';
import '../families/security';
import { shadowExfil } from '../chapters/shadow-exfil';
import { backupRoom } from '../chapters/backup-room';
import { lateralMove } from '../chapters/lateral-move';
import { nuclearOption } from '../chapters/nuclear-option';
import { impersonation } from '../chapters/impersonation';
import { meltdown } from '../chapters/meltdown';
import { endgameLeak } from '../chapters/endgame-leak';

export const chapters: Chapter[] = [shadowExfil, backupRoom, lateralMove, nuclearOption, impersonation, meltdown, endgameLeak];
