// Shows the parts of the first bundle in percent: node measure/bundle.mjs <tag>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const stats = JSON.parse(
  readFileSync(
    join(import.meta.dirname, '../versions', process.argv[2], 'dist/slowshop/browser-stats.json'),
    'utf8',
  ),
);
const first = Object.entries(stats.outputs).filter(([name]) => name.startsWith('main'));
const queue = first.map(([name]) => name);
const seen = new Set(queue);
for (const name of queue)
  for (const i of stats.outputs[name].imports)
    if (i.kind === 'import-statement' && stats.outputs[i.path] && !seen.has(i.path))
      seen.add(i.path) && queue.push(i.path);

const sizes = {};
for (const name of queue)
  for (const [file, { bytesInOutput }] of Object.entries(stats.outputs[name].inputs)) {
    const group =
      file.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1] ??
      file.match(/projects\/[^/]+/)?.[0] ??
      'src';
    sizes[group] = (sizes[group] ?? 0) + bytesInOutput;
  }
const all = Object.values(sizes).reduce((a, b) => a + b, 0);
for (const [group, bytes] of Object.entries(sizes)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 10))
  console.log(`${((100 * bytes) / all).toFixed(1).padStart(5)}%  ${group}`);
