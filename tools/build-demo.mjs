// Builds the online demo with the slow and the fast app: node tools/build-demo.mjs [base path]
// Result: site/index.html, site/slow/, site/fast/
import { execFileSync, spawn } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const SITE = join(ROOT, 'site');
const base = process.argv[2] ?? '/slowshop/';
const ng = join(ROOT, 'node_modules/@angular/cli/bin/ng.js');

// The slow app from Git, plus the start file of the demo.
const slow = join(ROOT, 'versions/demo-slow');
if (existsSync(join(slow, 'node_modules'))) unlinkSync(join(slow, 'node_modules'));
rmSync(slow, { recursive: true, force: true });
mkdirSync(slow, { recursive: true });
execFileSync('tar', ['-x'], {
  cwd: slow,
  input: execFileSync('git', ['-C', ROOT, 'archive', 'slow-base'], { maxBuffer: 1e9 }),
});
symlinkSync(join(ROOT, 'node_modules'), join(slow, 'node_modules'), 'junction');
for (const file of ['src/main.demo.ts', 'api/shop.d.mts'])
  copyFileSync(join(ROOT, file), join(slow, file));

const build = (cwd, name) =>
  new Promise((done, fail) => {
    const child = spawn(
      process.execPath,
      [
        ng,
        'build',
        '--browser=src/main.demo.ts',
        `--base-href=${base}${name}/`,
        '--output-path=dist/demo',
      ],
      { cwd },
    );
    let text = '';
    child.stdout.on('data', (d) => (text += d));
    child.stderr.on('data', (d) => (text += d));
    child.on('close', (code) =>
      code ? fail(new Error(text)) : done(join(cwd, 'dist/demo/browser')),
    );
  });

const [slowDist, fastDist] = await Promise.all([build(slow, 'slow'), build(ROOT, 'fast')]);
rmSync(SITE, { recursive: true, force: true });
cpSync(slowDist, join(SITE, 'slow'), { recursive: true });
cpSync(fastDist, join(SITE, 'fast'), { recursive: true });
copyFileSync(join(ROOT, 'tools/demo-start.html'), join(SITE, 'index.html'));
writeFileSync(join(SITE, '.nojekyll'), '');
console.log('site/ is ready');
