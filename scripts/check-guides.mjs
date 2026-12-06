// Guide consistency checks, run with `npm run check-guides`:
//  - leveling stages: a talent named in a stage (title or **bold** step) must be learned in the leveling build by then
//  - guide text: talents named in a spec's text or "Why this build" that neither of its builds takes (review by hand:
//    some are deliberate, like "Preparation isn't in this build")
//  - milestones: trainer abilities named in a class's milestones must be learned at that level
import { CLASSES } from '../src/data/classes/index.js';
import { LEVEL_ROTATIONS, rotationStages } from '../src/data/levelRotations.js';
import { learnLevels, stepLevel } from '../src/lib/stepLevels.js';
import { BUILD_WHY } from '../src/data/buildWhy.js';
import { expandBuild, indexTalents } from '../src/lib/talents.js';
import { classAbilities } from '../src/data/talents/index.js';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const word = (n) => new RegExp(`(?<![A-Za-z]['’ ]?)\\b${esc(n)}\\b(?! of\\b)`);
let stageIssues = 0;
let textIssues = 0;
let milestoneIssues = 0;

for (const cls of CLASSES) {
  const T = indexTalents(cls);
  const trainer = classAbilities(cls.id);
  const trained = new Set(trainer.map((a) => a[0]));
  const data = LEVEL_ROTATIONS[cls.id] ?? {};

  for (const spec of cls.specs) {
    const key = `${cls.id}/${spec.id}`;
    const learned = {};
    for (const p of expandBuild(cls, spec, 'leveling')) if (!(p.name in learned)) learned[p.name] = p.level;
    for (const [level, title, steps, tip, summary] of [...(data.shared ?? []), ...(data[spec.id] ?? [])]) {
      const text = [title, ...steps.flat(), tip ?? '', summary ?? ''].join(' ');
      const named = new Set([...text.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]));
      for (const t of Object.keys(T)) if (word(t).test(title)) named.add(t);
      for (const n of named) {
        if (!T[n] || trained.has(n)) continue;
        const at = learned[n];
        const saysLater = new RegExp(`${esc(n)}\\*\\*[^,.;]*?\\((\\d+)\\)`).exec(text);
        if (at === undefined) { console.log(`  stage  ${key} L${level} "${title}": ${n} is not in the leveling build`); stageIssues++; }
        else if (at > level && !(saysLater && Number(saysLater[1]) >= at)) { console.log(`  stage  ${key} L${level} "${title}": ${n} is learned at ${at}`); stageIssues++; }
      }
    }

    // The Rotation tab only shows steps usable at your level: every stage needs something to show at its first level,
    // and no step should be unusable forever (a talent the leveling build never takes).
    const levels = learnLevels(cls, spec);
    const all = rotationStages(cls, spec);
    for (const st of all) {
      const at = st.steps.map((s) => stepLevel(s.text, levels));
      if (!at.some((l) => l <= st.level)) { console.log(`  stage  ${key} L${st.level} "${st.title}": nothing usable at level ${st.level}`); stageIssues++; }
      st.steps.forEach((s, i) => { if (at[i] === Infinity) { console.log(`  stage  ${key} L${st.level} "${st.title}": never usable: ${s.text}`); stageIssues++; } });
    }

    const have = new Set([...spec.build, ...(spec.levelingBuild ?? [])].map((b) => b[0]));
    const { build, levelingBuild, ...rest } = spec;
    const text = JSON.stringify(rest) + JSON.stringify(BUILD_WHY[key] ?? {});
    const miss = Object.keys(T).filter((n) => !have.has(n) && !trained.has(n) && word(n).test(text)
      && !Object.keys(T).some((m) => m !== n && m.includes(n) && word(m).test(text))); // "Impact" inside "Arcane Impact"
    if (miss.length) { console.log(`  text   ${key}: ${miss.join(', ')}`); textIssues++; }
  }

  const learnAt = Object.fromEntries(trainer.map((a) => [a[0], a[1]]));
  for (const [level, name] of cls.milestones) {
    for (const part of name.split(/ & | \+ |, /)) {
      const at = learnAt[part.trim()];
      if (at !== undefined && at !== level) { console.log(`  milestone ${cls.id} ${level} "${name}": ${part.trim()} is learned at ${at}`); milestoneIssues++; }
    }
  }
}
console.log(`\nLeveling stages: ${stageIssues} issue(s). Guide text to review: ${textIssues} spec(s). Milestones: ${milestoneIssues} issue(s).`);
process.exitCode = stageIssues || milestoneIssues ? 1 : 0;
