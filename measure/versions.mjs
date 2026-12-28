// Builds the production version of every tag into versions/<tag>: node measure/versions.mjs [tag ...]
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TAGS } from './comparisons.mjs';

const ROOT = join(import.meta.dirname, '..');

async function build(tag) {
  const dir = join(ROOT, 'versions', tag);
  // The link must go first. A recursive delete must never follow it into node_modules.
  if (existsSync(join(dir, 'node_modules'))) unlinkSync(join(dir, 'node_modules'));
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const tar = execFileSync('git', ['-C', ROOT, 'archive', tag], { maxBuffer: 1e9 });
  execFileSync('tar', ['-x'], { cwd: dir, input: tar });
  symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'), 'junction');
  const ng = join(ROOT, 'node_modules/@angular/cli/bin/ng.js');
  const child = spawn(process.execPath, [ng, 'build', '--stats-json'], { cwd: dir });
  let text = '';
  child.stdout.on('data', (d) => (text += d));
  child.stderr.on('data', (d) => (text += d));
  const code = await new Promise((done) => child.on('close', done));
  writeFileSync(join(dir, 'build.txt'), text);
  console.log(tag, code === 0 ? 'ok' : 'FAILED', text.match(/Initial total.*/)?.[0] ?? text);
}

const tags = process.argv.length > 2 ? process.argv.slice(2) : TAGS;
for (let i = 0; i < tags.length; i += 3) await Promise.all(tags.slice(i, i + 3).map(build));
