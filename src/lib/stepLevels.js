// The level a rotation step becomes usable. A step like "**Cheap Shot** (26) or **Ambush** from stealth" is usable as
// soon as either option is; within one option every part must be learned:
//  - a level written in the text, like "(30)" or "(Feign Death at 30)",
//  - the trainer level of each **ability** it names (WoW Forever trainer data),
//  - the level the spec's leveling build takes each **talent** it names (never, if the build skips it).
// Bold names that are neither (pets, items, general advice) don't hold a step back.
import { classAbilities } from '../data/talents/index.js';
import { expandBuild, indexTalents } from './talents.js';

/** Learn levels by name for a class and spec: trainer abilities and the spec's leveling-build talents. */
export function learnLevels(cls, spec) {
  const levels = {};
  for (const name of Object.keys(indexTalents(cls))) levels[name] = Infinity;
  for (const p of expandBuild(cls, spec, 'leveling')) levels[p.name] = Math.min(levels[p.name], p.level);
  for (const [name, first] of classAbilities(cls.id)) levels[name] = Math.min(levels[name] ?? Infinity, first);
  return levels;
}

function partLevel(text, levels) {
  let need = 1;
  for (const m of text.matchAll(/\((?:[^()]*?\bat )?(\d{1,2})\)/g)) need = Math.max(need, Number(m[1]));
  for (const raw of text.split('**').filter((_, i) => i % 2)) {
    const name = raw.trim();
    if (levels[name] !== undefined) need = Math.max(need, levels[name]);
  }
  return need;
}

/** Level at which a step's text is usable (1 if nothing in it is level-gated; Infinity if never in this build). */
export function stepLevel(text, levels) {
  const options = text.split(/\s+\(?or\s+|\s+\/\s+/i);
  return Math.min(...options.map((o) => partLevel(o, levels)));
}
