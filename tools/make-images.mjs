// Draws the product pictures (own artwork, no stock photos): node tools/make-images.mjs
// Writes very large JPEG files with a little grain, the way they often come from a camera.
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = join(import.meta.dirname, '../public/img');

// Every drawing stands on the line y = 300 in a 480 x 340 field.
const ART = {
  laptop: `<rect x="110" y="96" width="260" height="172" rx="12" fill="#26324d"/><rect x="121" y="107" width="238" height="148" rx="4" fill="url(#screen)"/><path d="M121 220q60-60 118-20t120-50v105H121z" fill="#22d3ee" opacity=".45"/><path d="M121 240q70-40 130-12t108-30v57H121z" fill="#a78bfa" opacity=".55"/><path d="M78 268h324l18 24q2 8-8 8H68q-10 0-8-8z" fill="url(#metal)"/><rect x="200" y="268" width="80" height="7" rx="3" fill="#93a0b8"/>`,
  headphones: `<path d="M140 220C130 60 350 60 340 220" fill="none" stroke="url(#dark)" stroke-width="24" stroke-linecap="round"/><path d="M158 170C170 92 310 92 322 170" fill="none" stroke="#48577c" stroke-width="7"/><rect x="112" y="178" width="58" height="112" rx="28" fill="url(#dark)"/><rect x="310" y="178" width="58" height="112" rx="28" fill="url(#dark)"/><rect x="156" y="186" width="26" height="96" rx="13" fill="#0e7490"/><rect x="298" y="186" width="26" height="96" rx="13" fill="#0e7490"/>`,
  lamp: `<ellipse cx="180" cy="292" rx="66" ry="10" fill="url(#dark)"/><path d="M180 288L140 176 250 92" fill="none" stroke="url(#metal)" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><circle cx="140" cy="176" r="11" fill="#26324d"/><path d="M228 76l58 34q30 34 14 66l-106-62q8-32 34-38z" fill="url(#amber)"/><ellipse cx="248" cy="146" rx="62" ry="12" transform="rotate(30 248 146)" fill="#fff6d6"/>`,
  camera: `<path d="M190 116l16-30h68l16 30z" fill="#26324d"/><rect x="100" y="112" width="280" height="186" rx="22" fill="url(#dark)"/><rect x="100" y="150" width="280" height="96" fill="#39486e"/><circle cx="240" cy="204" r="78" fill="url(#metal)"/><circle cx="240" cy="204" r="60" fill="#111a30"/><circle cx="240" cy="204" r="42" fill="url(#glass)"/><circle cx="224" cy="188" r="12" fill="#fff" opacity=".7"/><rect x="124" y="98" width="42" height="16" rx="6" fill="#b45309"/><circle cx="346" cy="134" r="8" fill="#f87171"/>`,
  chair: `<path d="M170 60q70-22 140 0 16 60 2 116H168q-14-56 2-116z" fill="url(#teal)"/><path d="M150 188h180q18 0 16 18t-22 18H156q-20 0-22-18t16-18z" fill="#0b5568"/><rect x="232" y="224" width="16" height="40" fill="#5b6785"/><path d="M240 258l-78 34M240 258l78 34M240 258v36" stroke="#26324d" stroke-width="11" stroke-linecap="round"/><circle cx="162" cy="294" r="8" fill="#111a30"/><circle cx="318" cy="294" r="8" fill="#111a30"/><circle cx="240" cy="295" r="8" fill="#111a30"/><path d="M142 196v-44h26M338 196v-44h-26" fill="none" stroke="#26324d" stroke-width="10" stroke-linecap="round"/>`,
  watch: `<path d="M204 40h72l10 70H194zM194 236h92l-10 66h-72z" fill="url(#amber)"/><circle cx="240" cy="172" r="82" fill="url(#metal)"/><circle cx="240" cy="172" r="68" fill="#111a30"/><circle cx="240" cy="172" r="60" fill="none" stroke="#5b6785" stroke-width="3" stroke-dasharray="3 28.4"/><path d="M240 172v-42M240 172l30 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M240 172l-18 44" stroke="#22d3ee" stroke-width="3"/><circle cx="240" cy="172" r="6" fill="#22d3ee"/><rect x="321" y="162" width="14" height="20" rx="4" fill="#93a0b8"/>`,
};
const BACK = {
  laptop: ['#dbeafe', '#93c5fd'],
  headphones: ['#ede9fe', '#c4b5fd'],
  lamp: ['#fef3c7', '#fcd34d'],
  camera: ['#ffe4e6', '#fda4af'],
  chair: ['#ccfbf1', '#5eead4'],
  watch: ['#e2e8f0', '#94a3b8'],
};
const grad = (id, a, b) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const DEFS = [
  ['metal', '#eef2f8', '#9aa8c0'],
  ['dark', '#3b4a70', '#141d36'],
  ['screen', '#1e3a8a', '#0b1326'],
  ['amber', '#fbbf24', '#b45309'],
  ['teal', '#2dd4bf', '#0e7490'],
  ['glass', '#67e8f9', '#1e3a8a'],
]
  .map((g) => grad(...g))
  .join('');
const shadow = (x, y, w) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="11" fill="#14213d" opacity=".22" filter="url(#blur)"/>`;

const page = (w, h, box, inner, defs = '') =>
  `<!doctype html><style>body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}" preserveAspectRatio="xMidYMid slice"><defs>${DEFS}${defs}<filter id="blur"><feGaussianBlur stdDeviation="7"/></filter></defs>${inner}</svg>`;

const product = (name) =>
  page(
    1600,
    1100,
    '0 0 480 330',
    `<rect width="480" height="330" fill="url(#back)"/><rect y="272" width="480" height="60" fill="#fff" opacity=".45"/>${shadow(240, 300, 150)}${ART[name]}`,
    grad('back', ...BACK[name]),
  );
const hero = page(
  1600,
  560,
  '0 0 1600 560',
  `<rect width="1600" height="560" fill="url(#back)"/><circle cx="1130" cy="230" r="330" fill="#fff" opacity=".35"/><rect y="446" width="1600" height="114" fill="#f8fafc"/><rect y="446" width="1600" height="6" fill="#cbd5e1"/>${[
    ['chair', 620, 100, 1.15],
    ['lamp', 1130, 30, 1.38],
    ['laptop', 850, 105, 1.14],
    ['headphones', 1100, 250, 0.72],
    ['watch', 790, 316, 0.45],
  ]
    .map(
      ([n, x, y, s]) =>
        `<g transform="translate(${x} ${y}) scale(${s})">${shadow(240, 302, 130)}${ART[n]}</g>`,
    )
    .join('')}`,
  grad('back', '#e0f2fe', '#a5b4fc'),
);

const work = mkdtempSync(join(tmpdir(), 'slowshop-img-'));
async function make(name, html, w, h) {
  const file = join(work, `${name}.html`),
    png = join(work, `${name}.png`);
  writeFileSync(file, html);
  await run(CHROME, [
    '--headless=new',
    '--no-first-run',
    '--hide-scrollbars',
    '--force-device-scale-factor=2',
    `--user-data-dir=${join(work, 'p-' + name)}`,
    `--window-size=${w},${h}`,
    `--screenshot=${png}`,
    pathToFileURL(file).href,
  ]);
  await run('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-i',
    png,
    '-vf',
    `crop=${w * 2}:${h * 2}:0:0,noise=alls=8:allf=u`,
    '-q:v',
    '3',
    join(OUT, `${name}.jpg`),
  ]);
}
const jobs = [
  ['hero', hero, 1600, 560],
  ...Object.keys(ART).map((n) => [n, product(n), 1600, 1100]),
];
for (let i = 0; i < jobs.length; i += 3)
  await Promise.all(jobs.slice(i, i + 3).map((j) => make(...j)));
rmSync(work, { recursive: true, force: true, maxRetries: 5 });
