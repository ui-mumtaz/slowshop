// Measures the built versions like a user, with the installed Chrome:
//   node measure/measure.mjs                 all comparisons, 5 runs, writes results/
//   node measure/measure.mjs --runs=1 --only=4   quick look at one fix, writes nothing
//   node measure/measure.mjs --test=search       one test again, puts the new numbers into results/
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { COMPARISONS } from './comparisons.mjs';

const ROOT = join(import.meta.dirname, '..');
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const RUNS = Number(args.runs ?? 5);
const wanted = COMPARISONS.map((c) => ({
  ...c,
  tests: c.tests.filter((t) => !args.test || t === args.test),
})).filter((c) => c.tests.length && (!args.only || c.id.startsWith(args.only)));

// The network of an office or home connection, the same as Lighthouse "desktop".
// The processor is not slowed down: with 5,000 rows, Chrome's slow mode closed the tab.
const NETWORK = {
  offline: false,
  latency: 40,
  downloadThroughput: 10_240_000 / 8,
  uploadThroughput: 10_240_000 / 8,
};
const SCREEN = { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

// ---- one web server for each version
const servers = {};
let port = 4801;
for (const tag of new Set(wanted.flatMap((c) => [c.before, c.after]))) {
  const cwd = join(ROOT, 'versions', tag);
  const child = spawn(
    process.execPath,
    ['api/server.mjs', '--app=dist/slowshop/browser', `--port=${port}`],
    { cwd, stdio: 'ignore' },
  );
  servers[tag] = { child, url: `http://localhost:${port++}` };
}

// ---- Chrome
const profile = mkdtempSync(join(tmpdir(), 'slowshop-measure-'));
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    '--no-first-run',
    '--disable-extensions',
    '--disable-background-networking',
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);
const address = await new Promise((done) =>
  chrome.stderr.on('data', (d) => {
    const m = String(d).match(/ws:\/\/\S+/);
    if (m) done(m[0]);
  }),
);
const socket = new WebSocket(address);
await new Promise((r) => (socket.onopen = r));
let nextId = 0;
const waiting = new Map();
const listeners = new Map();
socket.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) {
    const { ok, no } = waiting.get(m.id);
    waiting.delete(m.id);
    return m.error ? no(new Error(m.error.message)) : ok(m.result);
  }
  listeners.get(m.sessionId)?.(m.method, m.params);
};
const send = (method, params = {}, sessionId) =>
  new Promise((ok, no) => {
    const id = ++nextId;
    // Nothing here takes longer than 60 seconds. Without this, one lost answer would stop the script for ever.
    const timer = setTimeout(
      () => no(new Error(`No answer: ${method} ${JSON.stringify(params).slice(0, 200)}`)),
      60_000,
    );
    const end = (then) => (value) => {
      clearTimeout(timer);
      then(value);
    };
    waiting.set(id, { ok: end(ok), no: end(no) });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

// Runs in the page before the app starts.
const IN_PAGE = `
  window.__lcp = 0; window.__cls = 0; window.__events = []; window.__formatters = 0;
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.interactionId) window.__events.push(e.duration); })).observe({ type: 'event', durationThreshold: 16, buffered: true });
  // The time when the screen shows what the test is true for.
  window.__shown = (test) => new Promise((done) => {
    const look = () => (test() ? setTimeout(() => done(performance.now())) : requestAnimationFrame(look));
    requestAnimationFrame(look);
  });
  window.__updates = () => Number(document.querySelector('[data-updates]')?.dataset.updates ?? 0);
`;
const COUNT_FORMATTERS = `
  { const Real = Intl.NumberFormat; Intl.NumberFormat = new Proxy(Real, { construct(t, a) { window.__formatters++; return new t(...a); } }); }
`;

/** Opens a new page with an empty cache, runs the test and closes the page. */
async function inNewPage(tag, { slowNetwork = false, count = false }, test) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', {
    url: 'about:blank',
    browserContextId,
    ...{ width: SCREEN.width, height: SCREEN.height },
  });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cdp = (method, params) => send(method, params, sessionId);
  const url = servers[tag].url;
  const requests = new Map();
  let lastNetwork = Date.now();
  listeners.set(sessionId, (method, p) => {
    if (!method.startsWith('Network.')) return;
    lastNetwork = Date.now();
    if (method === 'Network.requestWillBeSent')
      requests.set(p.requestId, { url: p.request.url, type: p.type, bytes: 0, done: false });
    const r = requests.get(p.requestId);
    if (!r) return;
    if (method === 'Network.loadingFinished')
      Object.assign(r, { bytes: p.encodedDataLength, done: true });
    if (method === 'Network.loadingFailed') Object.assign(r, { done: true, cancelled: p.canceled });
  });
  const js = async (expression) => {
    const r = await cdp('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails)
      throw new Error(
        `${tag}: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`,
      );
    return r.result.value;
  };
  const click = async (selector, text = '') => {
    const at = await js(
      `(() => { const e = [...document.querySelectorAll(${JSON.stringify(selector)})].find((x) => x.textContent.includes(${JSON.stringify(text)})); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`,
    );
    if (!at) throw new Error(`${tag}: nothing to click for ${selector} ${text}`);
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at });
    await cdp('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      ...at,
      button: 'left',
      clickCount: 1,
    });
    await cdp('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      ...at,
      button: 'left',
      clickCount: 1,
    });
  };
  const quiet = async (ms = 600) => {
    for (;;) {
      await wait(100);
      if ([...requests.values()].every((r) => r.done) && Date.now() - lastNetwork > ms) return;
    }
  };
  const open = async (path) => {
    await cdp('Page.navigate', { url: url + path });
    await quiet();
  };
  try {
    await cdp('Page.enable');
    await cdp('Network.enable');
    await cdp('Emulation.setDeviceMetricsOverride', SCREEN);
    if (slowNetwork) await cdp('Network.emulateNetworkConditions', NETWORK);
    await cdp('Page.addScriptToEvaluateOnNewDocument', {
      source: IN_PAGE + (count ? COUNT_FORMATTERS : ''),
    });
    return await test({ cdp, js, click, open, quiet, requests, url });
  } finally {
    listeners.delete(sessionId);
    await send('Target.closeTarget', { targetId });
    await send('Target.disposeBrowserContext', { browserContextId });
  }
}

const productsReady = (n) =>
  `__shown(() => __updates() >= ${n} && document.querySelector('.row a'))`;
const settle = () => wait(400);

// ---- the tests. `time` needs several runs. `count` always gives the same number, so it is a separate, single run.
const TESTS = {
  load: {
    labels: {
      js: ['JavaScript before scrolling', 'kB'],
      images: ['Images before scrolling', 'kB'],
      lcp: ['Main content visible (LCP)', 'ms'],
      cls: ['Page movement (CLS)', ''],
    },
    time: (tag) =>
      inNewPage(tag, { slowNetwork: true }, async ({ js, open, requests }) => {
        await open('/');
        const size = (test) =>
          Math.round(
            [...requests.values()].filter(test).reduce((sum, r) => sum + r.bytes, 0) / 1000,
          );
        return {
          js: size((r) => r.url.endsWith('.js')),
          images: size((r) => r.url.endsWith('.jpg')),
          lcp: Math.round(await js('__lcp')),
          cls: Number((await js('__cls')).toFixed(3)),
        };
      }),
  },
  click: {
    labels: {
      click: ['Click on "Tips" to next picture', 'ms'],
      formatters: ['Number formatters made by the click', ''],
    },
    time: (tag) =>
      inNewPage(tag, {}, async ({ js, click, open }) => {
        await open('/products');
        await js(productsReady(1));
        await settle();
        await js('void (__events.length = 0)');
        await click('.tips button');
        await js(`__shown(() => document.querySelector('.tips p'))`);
        await settle();
        return { click: await js('Math.max(0, ...__events)') };
      }),
    count: (tag) =>
      inNewPage(tag, { count: true }, async ({ js, click, open }) => {
        await open('/products');
        await js(productsReady(1));
        await settle();
        await js('void (__formatters = 0)');
        await click('.tips button');
        await settle();
        return { formatters: await js('__formatters') };
      }),
  },
  refresh: {
    labels: { refresh: ['New data arrived to new picture', 'ms'], rows: ['Rows made again', ''] },
    time: (tag) =>
      inNewPage(tag, {}, async ({ js, click, open }) => {
        await open('/products');
        await js(productsReady(1));
        await settle();
        await click('header button', 'Refresh');
        const shown = await js(productsReady(2));
        const arrived = await js(
          `performance.getEntriesByType('resource').filter((e) => e.name.includes('/api/products')).at(-1).responseEnd`,
        );
        return { refresh: Math.round(shown - arrived) };
      }),
    count: (tag) =>
      inNewPage(tag, {}, async ({ js, click, open }) => {
        await open('/products');
        await js(productsReady(1));
        await settle();
        await js(
          `void (window.__rows = 0, new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.matches?.('.row')) __rows++; }))).observe(document.querySelector('main'), { childList: true, subtree: true }))`,
        );
        await click('header button', 'Refresh');
        await js(productsReady(2));
        await settle();
        return { rows: await js('__rows') };
      }),
  },
  open: {
    labels: {
      open: ['Click on "Products" to list visible', 'ms'],
      elements: ['Elements on the page', ''],
    },
    time: (tag) =>
      inNewPage(tag, {}, async ({ js, click, open }) => {
        await open('/');
        await js(
          `void document.addEventListener('click', (e) => (window.__start = e.timeStamp), { capture: true, once: true })`,
        );
        await click('nav a', 'Products');
        const shown = await js(productsReady(1));
        return { open: Math.round(shown - (await js('__start'))) };
      }),
    count: (tag) =>
      inNewPage(tag, {}, async ({ js, open }) => {
        await open('/products');
        await js(productsReady(1));
        await settle();
        return { elements: await js(`document.querySelectorAll('*').length`) };
      }),
  },
  search: {
    labels: {
      requests: ['Requests while typing "laptop" fast', ''],
      shown: ['Products shown at the end', ''],
      expected: ['Products that match "laptop"', ''],
      slowRequests: ['Requests while typing slowly', ''],
      slowCancelled: ['Old requests cancelled while typing slowly', ''],
    },
    count: async (tag) => {
      const fast = await typeLaptop(tag, 120);
      const slow = await typeLaptop(tag, 400);
      return { ...fast, slowRequests: slow.requests, slowCancelled: slow.cancelled };
    },
  },
  tour: {
    labels: {
      again: ['Open the same product a second time', 'ms'],
      details: ['Supplier and category requests for 5 visits', ''],
    },
    time: (tag) => tour(tag, (t) => ({ again: t.again })),
    count: (tag) => tour(tag, (t) => ({ details: t.details })),
  },
};

function typeLaptop(tag, pause) {
  return inNewPage(tag, {}, async ({ cdp, js, click, open, quiet, requests, url }) => {
    const expected = (await fetch(`${url}/api/products?search=laptop`).then((r) => r.json()))
      .length;
    await open('/products');
    await js(productsReady(1));
    await settle();
    requests.clear();
    await click('header input');
    // Like a person: the next key comes, even if the page is still busy with the last one.
    const keys = [];
    for (const text of 'laptop') {
      keys.push(cdp('Input.dispatchKeyEvent', { type: 'keyDown', text, key: text }));
      keys.push(cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: text }));
      await wait(pause);
    }
    await Promise.all(keys);
    await wait(500);
    await quiet(1200);
    const sent = [...requests.values()].filter((r) => r.url.includes('/api/products'));
    // A slow app still draws after the last answer. Wait until every answer was shown.
    const answers = sent.filter((r) => !r.cancelled).length;
    await js(`__shown(() => __updates() >= ${1 + answers})`);
    await settle();
    return {
      requests: sent.length,
      cancelled: sent.filter((r) => r.cancelled).length,
      shown: parseInt(await js(`document.querySelector('[data-updates]').textContent`), 10),
      expected,
    };
  });
}

// Opens the products 1, 2, 1, 3, 1 from the list. The third visit is the second time for product 1.
function tour(tag, pick) {
  return inNewPage(tag, {}, async ({ js, click, open, requests }) => {
    await open('/products');
    let again = 0;
    const visits = [1, 2, 1, 3, 1];
    for (const [i, id] of visits.entries()) {
      await js(productsReady(1));
      await settle();
      await js(
        `void document.addEventListener('click', (e) => (window.__start = e.timeStamp), { capture: true, once: true })`,
      );
      await click(`a[href="/products/${id}"]`);
      const shown = await js(`__shown(() => document.querySelector('dl'))`);
      if (i === 2) again = Math.round(shown - (await js('__start')));
      await click('main a', 'Back');
    }
    return pick({
      again,
      details: [...requests.values()].filter((r) => /suppliers|categories/.test(r.url)).length,
    });
  });
}

// ---- run
const buildSize = (tag) => {
  const m = readFileSync(join(ROOT, 'versions', tag, 'build.txt'), 'utf8').match(
    /Initial total\s*\|\s*([\d.]+ \wB) \|\s*([\d.]+ \wB)/,
  );
  return { raw: m[1], transfer: m[2] };
};
const results = [];
try {
  await wait(700);
  for (const { id, before, after, tests } of wanted) {
    const metrics = [];
    for (const name of tests) {
      const { labels, time, count } = TESTS[name];
      const values = { [before]: [], [after]: [] };
      // The two versions take turns, so a warm computer does not help one side.
      if (time)
        for (let i = 0; i < RUNS; i++)
          for (const tag of i % 2 ? [after, before] : [before, after])
            values[tag].push(await time(tag));
      const counted = count ? { [before]: await count(before), [after]: await count(after) } : {};
      for (const [key, [label, unit]] of Object.entries(labels)) {
        const side = (tag) => {
          const runs = values[tag].map((v) => v[key]).filter((v) => v !== undefined);
          return runs.length ? { value: middle(runs), runs } : { value: counted[tag][key] };
        };
        const metric = { key, label, unit, before: side(before), after: side(after) };
        metrics.push(metric);
        console.log(
          `${id} | ${label} | ${metric.before.value} -> ${metric.after.value} ${unit} ${metric.before.runs ? JSON.stringify([metric.before.runs, metric.after.runs]) : ''}`,
        );
      }
    }
    results.push({
      id,
      before,
      after,
      build: tests.includes('load')
        ? { before: buildSize(before), after: buildSize(after) }
        : undefined,
      metrics,
    });
  }
  const { product } = await send('Browser.getVersion');
  if (args.test && !args.only) {
    const file = join(ROOT, 'results/results.json');
    const all = JSON.parse(readFileSync(file, 'utf8'));
    for (const r of results)
      for (const m of r.metrics) {
        const old = all.results.find((x) => x.id === r.id).metrics;
        old[old.findIndex((x) => x.key === m.key)] = m;
      }
    writeFileSync(file, JSON.stringify(all, null, 2) + '\n');
    execFileSync(process.execPath, [join(ROOT, 'measure/table.mjs')], { stdio: 'inherit' });
  } else if (!args.only && RUNS >= 5) {
    const info = {
      date: new Date().toISOString().slice(0, 10),
      chrome: product,
      node: process.version,
      processor: cpus()[0].model,
      runs: RUNS,
      network: '10 Mbit/s, 40 ms delay (only for the loading test)',
      cpu: 'normal speed of this computer',
      screen: '1280 x 800',
    };
    mkdirSync(join(ROOT, 'results'), { recursive: true });
    writeFileSync(
      join(ROOT, 'results/results.json'),
      JSON.stringify({ info, results }, null, 2) + '\n',
    );
    execFileSync(process.execPath, [join(ROOT, 'measure/table.mjs')], { stdio: 'inherit' });
  }
} finally {
  await send('Browser.close').catch(() => {});
  Object.values(servers).forEach((s) => s.child.kill());
  await wait(800);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
process.exit();
