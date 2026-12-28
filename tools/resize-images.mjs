// Makes the image files for the web from the large pictures: node tools/resize-images.mjs <folder with the large files>
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join, parse } from 'node:path';

const from = process.argv[2];
const to = join(import.meta.dirname, '../public/img');
for (const file of readdirSync(from).filter((f) => f.endsWith('.jpg'))) {
  const { name } = parse(file);
  for (const width of name === 'hero' ? [640, 1600] : [320, 640]) {
    const out = join(to, `${name}-${width}.jpg`);
    execFileSync('ffmpeg', [
      '-y',
      '-v',
      'error',
      '-i',
      join(from, file),
      '-vf',
      `scale=${width}:-2`,
      '-q:v',
      '2',
      out,
    ]);
  }
}
