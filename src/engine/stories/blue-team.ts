// The chapters of the story "blue-team", in order: the module the game loads
// when the story is opened (see story-registry.ts). Its place among the
// stories, and what it opens after, are in chapters/index.ts.
// Its tools (rkhunter, ufw) are core commands: no family to load here.
import type { Chapter } from '../world';
import { detection, investigation, containment, hardening, recovery } from '../chapters/blue-team';

export const chapters: Chapter[] = [detection, investigation, containment, hardening, recovery];
