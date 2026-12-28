// Writes results/RESULTS.md from results/results.json: node measure/table.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(import.meta.dirname, '../results');
const { info, results } = JSON.parse(readFileSync(join(DIR, 'results.json'), 'utf8'));
const show = (v, unit) => `${v.toLocaleString('en-US')}${unit ? ' ' + unit : ''}`;
const runs = (m) =>
  m.before.runs ? `${m.before.runs.join(', ')} / ${m.after.runs.join(', ')}` : 'counted once';

/** With overlapping runs we do not claim a change. */
export function verdict(m) {
  const [b, a] = [m.before, m.after];
  if (b.value === a.value) return 'same';
  if (!b.runs) return 'changed';
  const apart =
    Math.max(...a.runs) < Math.min(...b.runs) || Math.min(...a.runs) > Math.max(...b.runs);
  return apart ? 'clear' : 'not clear';
}

let text = `# Results

Written by \`measure/table.mjs\`. Do not edit by hand.

Production builds, ${info.date}, ${info.chrome}, Node ${info.node}, ${info.processor}, screen ${info.screen}.
Network: ${info.network}. Processor: ${info.cpu}. ${info.runs} runs, the middle value counts. Other computers give other numbers.

"clear" means: all runs after the fix are on one side of all runs before it. "not clear" means: the runs overlap, so we claim nothing.
`;
for (const r of results) {
  text += `\n## ${r.id}\n\n\`${r.before}\` compared with \`${r.after}\`\n\n| What | Before | After | Difference | All runs, before / after |\n|---|---|---|---|---|\n`;
  if (r.build)
    text += `| Initial size in \`ng build\` | ${r.build.before.raw} | ${r.build.after.raw} | ${r.build.before.raw === r.build.after.raw ? 'same' : 'changed'} | build output |\n`;
  for (const m of r.metrics)
    text += `| ${m.label} | ${show(m.before.value, m.unit)} | ${show(m.after.value, m.unit)} | ${verdict(m)} | ${runs(m)} |\n`;
}
writeFileSync(join(DIR, 'RESULTS.md'), text);
console.log('results/RESULTS.md');
