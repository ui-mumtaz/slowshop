// All interview texts are here. The guide page and INTERVIEW-TIPS.md are both made from this file.
// The numbers are not here. They come from results/results.json.

export interface Fix {
  id: string;
  step: 'Load' | 'Render' | 'Data' | 'Verify';
  title: string;
  problem: string;
  find: string;
  slow: string;
  fast: string;
  limit: string;
  say: string;
  /** Which measurements to show: [comparison, metric]. */
  numbers: [string, string][];
}

export const ANSWER = [
  'First, I measure. I check if the problem is slow loading or slow interaction. I use Lighthouse and Chrome DevTools, and Angular DevTools to find the slow component.',
  'If loading is slow, I look at the bundle. I lazy load the routes, send images in the right size, and defer heavy sections that are not on the first screen.',
  'If interaction is slow, I look at change detection. I move slow template work into computed signals, track lists by id, and use virtual scroll for very long lists.',
  'Then I look at the data. I debounce the search, cancel old requests, load page by page, and cache only what is safe to cache, with an expiry time.',
  'Finally, I measure again in a production build, and I add a bundle budget, so the problem does not come back.',
];

export const FRAMEWORK = [
  { letter: 'M', name: 'Measure', text: 'Find the real problem first.' },
  { letter: 'L', name: 'Load', text: 'Send less code and smaller files at the start.' },
  { letter: 'R', name: 'Render', text: 'Do less work on the screen.' },
  { letter: 'D', name: 'Data', text: 'Make fewer and smarter requests.' },
  { letter: 'V', name: 'Verify', text: 'Measure again, and stop it coming back.' },
];

export const FIXES: Fix[] = [
  {
    id: '1',
    step: 'Load',
    title: 'Lazy routes',
    problem: 'The user opens the dashboard, but downloads the code of all pages.',
    find: 'Look at "Initial total" in the output of ng build.',
    slow: `import { Orders } from './pages/orders';

{ path: 'orders', component: Orders }`,
    fast: `{
  path: 'orders',
  loadComponent: () =>
    import('./pages/orders').then((m) => m.Orders),
}`,
    limit:
      'The first visit of a page needs one more request. Keep the first page in the first bundle. Shared code stays there too, so check the size after the change.',
    say: 'I lazy load the routes, and then I check the bundle again. Lazy routes do not help if a shared library still pulls everything into the first bundle.',
    numbers: [
      ['1 Lazy routes', 'build'],
      ['1 Lazy routes', 'js'],
    ],
  },
  {
    id: '1b',
    step: 'Load',
    title: 'A shared UI library in the first bundle',
    problem:
      'The menu uses one small part of the UI library. The bundler also adds the form part, and with it all of Angular Forms.',
    find: 'Build with --stats-json and look for packages that the first page does not need.',
    slow: `// projects/shop-ui has no package.json.
// The bundler must keep every file of the
// library, in case loading it does something.
import { Notifications } from 'shop-ui';`,
    fast: `// projects/shop-ui/package.json
{
  "name": "shop-ui",
  "sideEffects": false
}`,
    limit:
      'Only write this when it is true. A file that changes global things on import, like a polyfill or global CSS, would be lost.',
    say: 'I check what a shared library brings with it. With sideEffects false, the bundler can leave out the parts nobody uses.',
    numbers: [
      ['1b Library without side effects', 'build'],
      ['1b Library without side effects', 'js'],
    ],
  },
  {
    id: '2',
    step: 'Load',
    title: 'Images',
    problem:
      'A picture of 3,200 pixels is shown in a small box. The text jumps when the pictures arrive.',
    find: 'Sort the Network tab by size. Lighthouse also shows images that are too large.',
    slow: `<img [src]="'img/' + product.image + '.jpg'"
     [alt]="product.name" />`,
    fast: `<img [ngSrc]="product.image"
     ngSrcset="320w, 640w"
     sizes="(max-width: 720px) 45vw, 27vw"
     width="640" height="440"
     [alt]="product.name" />`,
    limit:
      'NgOptimizedImage does not make a file smaller. You need smaller files or an image service. The directive then picks the right file, keeps the space free and loads the main image first.',
    say: 'First I make the files smaller. Then NgOptimizedImage picks the right size, stops the page from jumping, and gives priority to the main image.',
    numbers: [
      ['2a Smaller image files', 'images'],
      ['2a Smaller image files', 'lcp'],
      ['2b NgOptimizedImage', 'images'],
      ['2b NgOptimizedImage', 'lcp'],
      ['2b NgOptimizedImage', 'cls'],
    ],
  },
  {
    id: '3',
    step: 'Load',
    title: '@defer for the chart',
    problem: 'The chart library loads at the start, but the chart is far down the page.',
    find: 'The bundle data shows chart.js as the largest part of the first bundle.',
    slow: `<app-sales-chart />`,
    fast: `@defer (on viewport) {
  <app-sales-chart />
} @placeholder {
  <div class="chart-space">
    The chart loads when you scroll here.
  </div>
}`,
    limit:
      'Do not defer what the user sees first. Give the placeholder the final height. And fix the images first: on a short page the chart is visible at once, so it loads at once.',
    say: 'I defer heavy parts below the first screen, and I check in the Network tab that the file really loads later.',
    numbers: [
      ['3 Defer the chart', 'build'],
      ['3 Defer the chart', 'js'],
      ['Trap: @defer too early', 'js'],
    ],
  },
  {
    id: '4',
    step: 'Render',
    title: 'computed() for slow template work',
    problem:
      'A click that has nothing to do with the products calculates the stock value of 5,000 products again.',
    find: 'Record the click in the Performance panel, or use the profiler of Angular DevTools.',
    slow: `@let summary = stockSummary();

protected stockSummary() {
  // sorts and formats 5,000 products
}`,
    fast: `@let summary = stockSummary();

protected readonly stockSummary = computed(() => {
  // the same code, but it runs again only
  // when products() changes
});`,
    limit:
      'The first calculation is still slow. If that hurts, improve the calculation itself. A cheap function in a template is fine.',
    say: 'OnPush does not help here, because the click is inside the component. computed() keeps the result until a signal it reads changes.',
    numbers: [
      ['4 computed()', 'click'],
      ['4 computed()', 'formatters'],
    ],
  },
  {
    id: '5',
    step: 'Render',
    title: 'track by id',
    problem:
      'After Refresh, the API sends the same products as new objects. Angular throws away all rows and makes them again.',
    find: 'Watch the rows in the Elements panel during Refresh. They all flash.',
    slow: `@for (product of products(); track product) {`,
    fast: `@for (product of products(); track product.id) {`,
    limit:
      'If the objects stay the same, the difference is small. The id must be unique. Use $index only for lists that never change their order.',
    say: 'I track by a unique id. Then new objects with the same id keep their rows, and Angular only changes what is different.',
    numbers: [
      ['5 track by id', 'refresh'],
      ['5 track by id', 'rows'],
    ],
  },
  {
    id: '6',
    step: 'Render',
    title: 'Virtual scroll',
    problem: '5,000 rows are on the page, but the user sees about twelve.',
    find: 'Count the elements: document.querySelectorAll("*").length',
    slow: `@for (product of products(); track product.id) {
  <div class="row">…</div>
}`,
    fast: `<cdk-virtual-scroll-viewport itemSize="48">
  <div class="row"
    *cdkVirtualFor="let product of products();
                    trackBy: byId">…</div>
</cdk-virtual-scroll-viewport>`,
    limit:
      'All rows need the same height. Ctrl+F finds only the rows on the page. For very large data, ask the server for one page at a time.',
    say: 'I draw only the visible rows. But first I ask if the user needs all these records, because pages from the server are often the better answer.',
    numbers: [
      ['6 Virtual scroll', 'open'],
      ['6 Virtual scroll', 'elements'],
    ],
  },
  {
    id: '7',
    step: 'Data',
    title: 'Search: wait and cancel',
    problem:
      'Every key sends a request. The answer for "l" arrives after the answer for "laptop", so the user sees the wrong list. In the slowest version nobody sees this bug: every key blocks the page, so the requests never overtake each other.',
    find: 'Type fast with the Network tab open, and look at the order of the answers.',
    slow: `onSearch(text: string) {
  this.api.products(text).subscribe(
    (products) => this.show(products));
}`,
    fast: `this.typed.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap((text) => this.api.products(text).pipe(
    catchError(() => EMPTY),
  )),
  takeUntilDestroyed(),
).subscribe((products) => this.show(products));`,
    limit:
      'After a performance fix, test the behaviour again, not only the speed. The server may still do the work of a cancelled request. Use switchMap only for reading. For saving, a cancelled request can lose data.',
    say: 'debounceTime saves requests. switchMap makes the result correct. They solve two different problems, so I use both.',
    numbers: [
      ['7 Search', 'requests'],
      ['7 Search', 'shown'],
      ['7 Search', 'expected'],
      ['7 Search', 'slowCancelled'],
    ],
  },
  {
    id: '8',
    step: 'Data',
    title: 'A cache with an expiry time',
    problem: 'Every product page asks for the same supplier and the same category again.',
    find: 'Open the same page twice, and look for equal requests in the Network tab.',
    slow: `supplier(id: number) {
  return this.http.get<Supplier>(
    \`/api/suppliers/\${id}\`);
}`,
    fast: `const saved = this.entries.get(url);
if (saved && saved.until > Date.now())
  return saved.data;

const data = this.http.get(url).pipe(shareReplay(1));
this.entries.set(url, {
  until: Date.now() + FIVE_MINUTES, data });
return data;`,
    limit:
      'Never cache stock or prices like this. Clear the cache after a change and when the user logs out.',
    say: 'I cache data that changes rarely, and I always say how old it may be. shareReplay alone keeps an answer for ever.',
    numbers: [
      ['8 Cache', 'again'],
      ['8 Cache', 'details'],
    ],
  },
  {
    id: '9',
    step: 'Verify',
    title: 'A budget that stops the build',
    problem: 'Next month somebody imports the chart in the wrong place, and the app is slow again.',
    find: 'Without a budget, nobody sees it.',
    slow: `"maximumWarning": "2MB",
"maximumError": "3MB"`,
    fast: `"maximumWarning": "350kB",
"maximumError": "400kB"`,
    limit: 'A budget checks the size, not the speed. Measure real users too.',
    say: 'I set the budget just above the size of today. Then the build fails when someone brings the problem back.',
    numbers: [],
  },
];

export const MISTAKES = [
  [
    'Without trackBy, Angular always makes the whole list again.',
    'Angular compares the objects. It makes the rows again when new objects arrive, for example after a refresh. That is why the id matters.',
  ],
  [
    'An object in a template is new on every check.',
    'Angular keeps it until a value inside it changes. See the Angular lab in this app.',
  ],
  [
    'OnPush updates only when an input changes.',
    'It also updates after an event in the component or its children, after markForCheck or the async pipe, and when a signal in the template changes.',
  ],
  [
    'Add OnPush everywhere.',
    'Since Angular 22, OnPush is the default. But the update adds Eager to old components where needed, so an old app still needs a plan.',
  ],
  [
    'Never call a function in a template.',
    'A cheap function or a signal is fine. Slow work belongs in computed() or a pure pipe.',
  ],
  [
    'private, readonly and return types make the app faster.',
    'They make the code better. The browser never sees them.',
  ],
  [
    'Facades and mappers make the app faster.',
    'They give the code a better structure. The app is faster only if there is less work or fewer requests.',
  ],
  [
    'Use a service worker for heavy calculations.',
    'Use a web worker for calculations. A service worker is for caching and offline use.',
  ],
  [
    'shareReplay is a complete cache.',
    'It keeps the answer for ever. You need an expiry time and a way to clear it. An error is not kept: the next reader asks again.',
  ],
];

export const QUESTIONS = [
  [
    'The API returns 10,000 records. What do you do?',
    'I ask if the user needs them all. Normally I load one page at a time, and search and sort on the server. If all rows must be in the browser, I use virtual scroll and track by id. I measure both, because 10,000 records are also a large download.',
  ],
  [
    'Your component uses OnPush, but the screen does not update. Why?',
    'Most often, somebody changed a value inside the same object. Angular sees the same reference and skips the component. I create a new object, or I use a signal. The Angular lab in this app shows it.',
  ],
  [
    'How do you know that your change really helped?',
    'I change one thing. I measure the production build before and after, on the same machine, several times, and I use the middle value. If the runs overlap, I do not say it is faster. After the release I look at real users.',
  ],
];

export const LEVELS = [
  {
    years: '3 years',
    goal: 'Show that you have done it.',
    points: [
      'Name four or five techniques, not fifteen.',
      'Give one example from your own work for each.',
      'Say what the user felt before and after.',
    ],
  },
  {
    years: '6 years',
    goal: 'Show how you find the cause.',
    points: [
      'Say which tool showed you the problem.',
      'Explain one trade-off, for example virtual scroll and Ctrl+F.',
      'Give one measured result, and say how you measured it.',
    ],
  },
  {
    years: '10+ years',
    goal: 'Show that the problem stays away.',
    points: [
      'Talk about budgets in the build and numbers from real users.',
      'Say what you did not fix, and why.',
      'Explain how you help the team to see problems early.',
    ],
  },
];
