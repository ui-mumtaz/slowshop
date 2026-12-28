// Writes INTERVIEW-TIPS.md from the texts of the guide page and the measured numbers: node tools/tips-file.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ANSWER,
  FIXES,
  FRAMEWORK,
  LEVELS,
  MISTAKES,
  QUESTIONS,
} from '../src/app/pages/guide/tips.ts';

const ROOT = join(import.meta.dirname, '..');
const { info, results } = JSON.parse(readFileSync(join(ROOT, 'results/results.json'), 'utf8'));
const show = (v, unit) => `${v.toLocaleString('en-US')} ${unit}`.trim();
const number = ([id, key]) => {
  const step = results.find((r) => r.id === id);
  const name = id.startsWith('Trap') ? ' (tried before the images had a size)' : '';
  if (key === 'build')
    return `| First bundle in \`ng build\` | ${step.build.before.raw} | ${step.build.after.raw} |`;
  const m = step.metrics.find((x) => x.key === key);
  return `| ${m.label}${name} | ${show(m.before.value, m.unit)} | ${show(m.after.value, m.unit)} |`;
};

let text = `# Interview tips: How do you optimize an Angular app?

Made by \`tools/tips-file.mjs\`. Numbers: production builds, ${info.date}, middle of ${info.runs} runs on one computer. Yours will be different. All runs are in \`results/RESULTS.md\`.

## The 60-second answer

${ANSWER.join('\n\n')}

## Five steps to remember

${FRAMEWORK.map((f) => `- **${f.letter}, ${f.name}:** ${f.text}`).join('\n')}

## The fixes
`;
for (const f of FIXES) {
  text += `\n### ${f.id}. ${f.title} (${f.step})\n\n**Problem:** ${f.problem}\n\n**How to find it:** ${f.find}\n\nSlow:\n\n\`\`\`\n${f.slow}\n\`\`\`\n\nFast:\n\n\`\`\`\n${f.fast}\n\`\`\`\n`;
  if (f.numbers.length)
    text += `\n| Measured | Before | After |\n|---|---|---|\n${f.numbers.map(number).join('\n')}\n`;
  text += `\n**Limit:** ${f.limit}\n\n> **Say this in the interview:** ${f.say}\n`;
}
text += `\n## Common mistakes\n\n| Many people say | Better |\n|---|---|\n${MISTAKES.map(([a, b]) => `| ${a} | ${b} |`).join('\n')}\n`;
text += `\n## Next questions\n${QUESTIONS.map(([q, a]) => `\n**${q}**\n\n${a}\n`).join('')}`;
text += `\n## What to say at your level\n${LEVELS.map((l) => `\n**${l.years}: ${l.goal}**\n\n${l.points.map((p) => `- ${p}`).join('\n')}\n`).join('')}`;
writeFileSync(join(ROOT, 'INTERVIEW-TIPS.md'), text);
console.log('INTERVIEW-TIPS.md');
