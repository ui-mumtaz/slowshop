# Interview tips: How do you optimize an Angular app?

Made by `tools/tips-file.mjs`. Numbers: production builds, 2026-12-28, middle of 5 runs on one computer. Yours will be different. All runs are in `results/RESULTS.md`.

## The 60-second answer

First, I measure. I check if the problem is slow loading or slow interaction. I use Lighthouse and Chrome DevTools, and Angular DevTools to find the slow component.

If loading is slow, I look at the bundle. I lazy load the routes, send images in the right size, and defer heavy sections that are not on the first screen.

If interaction is slow, I look at change detection. I move slow template work into computed signals, track lists by id, and use virtual scroll for very long lists.

Then I look at the data. I debounce the search, cancel old requests, load page by page, and cache only what is safe to cache, with an expiry time.

Finally, I measure again in a production build, and I add a bundle budget, so the problem does not come back.

## Five steps to remember

- **M, Measure:** Find the real problem first.
- **L, Load:** Send less code and smaller files at the start.
- **R, Render:** Do less work on the screen.
- **D, Data:** Make fewer and smarter requests.
- **V, Verify:** Measure again, and stop it coming back.

## The fixes

### 1. Lazy routes (Load)

**Problem:** The user opens the dashboard, but downloads the code of all pages.

**How to find it:** Look at "Initial total" in the output of ng build.

Slow:

```
import { Orders } from './pages/orders';

{ path: 'orders', component: Orders }
```

Fast:

```
{
  path: 'orders',
  loadComponent: () =>
    import('./pages/orders').then((m) => m.Orders),
}
```

| Measured | Before | After |
|---|---|---|
| First bundle in `ng build` | 588.81 kB | 583.31 kB |
| JavaScript before scrolling | 187 kB | 184 kB |

**Limit:** The first visit of a page needs one more request. Keep the first page in the first bundle. Shared code stays there too, so check the size after the change.

> **Say this in the interview:** I lazy load the routes, and then I check the bundle again. Lazy routes do not help if a shared library still pulls everything into the first bundle.

### 1b. A shared UI library in the first bundle (Load)

**Problem:** The menu uses one small part of the UI library. The bundler also adds the form part, and with it all of Angular Forms.

**How to find it:** Build with --stats-json and look for packages that the first page does not need.

Slow:

```
// projects/shop-ui has no package.json.
// The bundler must keep every file of the
// library, in case loading it does something.
import { Notifications } from 'shop-ui';
```

Fast:

```
// projects/shop-ui/package.json
{
  "name": "shop-ui",
  "sideEffects": false
}
```

| Measured | Before | After |
|---|---|---|
| First bundle in `ng build` | 583.31 kB | 531.79 kB |
| JavaScript before scrolling | 184 kB | 172 kB |

**Limit:** Only write this when it is true. A file that changes global things on import, like a polyfill or global CSS, would be lost.

> **Say this in the interview:** I check what a shared library brings with it. With sideEffects false, the bundler can leave out the parts nobody uses.

### 2. Images (Load)

**Problem:** A picture of 3,200 pixels is shown in a small box. The text jumps when the pictures arrive.

**How to find it:** Sort the Network tab by size. Lighthouse also shows images that are too large.

Slow:

```
<img [src]="'img/' + product.image + '.jpg'"
     [alt]="product.name" />
```

Fast:

```
<img [ngSrc]="product.image"
     ngSrcset="320w, 640w"
     sizes="(max-width: 720px) 45vw, 27vw"
     width="640" height="440"
     [alt]="product.name" />
```

| Measured | Before | After |
|---|---|---|
| Images before scrolling | 2,658 kB | 183 kB |
| Main content visible (LCP) | 708 ms | 504 ms |
| Images before scrolling | 183 kB | 120 kB |
| Main content visible (LCP) | 552 ms | 540 ms |
| Page movement (CLS) | 0.253 | 0 |

**Limit:** NgOptimizedImage does not make a file smaller. You need smaller files or an image service. The directive then picks the right file, keeps the space free and loads the main image first.

> **Say this in the interview:** First I make the files smaller. Then NgOptimizedImage picks the right size, stops the page from jumping, and gives priority to the main image.

### 3. @defer for the chart (Load)

**Problem:** The chart library loads at the start, but the chart is far down the page.

**How to find it:** The bundle data shows chart.js as the largest part of the first bundle.

Slow:

```
<app-sales-chart />
```

Fast:

```
@defer (on viewport) {
  <app-sales-chart />
} @placeholder {
  <div class="chart-space">
    The chart loads when you scroll here.
  </div>
}
```

| Measured | Before | After |
|---|---|---|
| First bundle in `ng build` | 538.23 kB | 318.81 kB |
| JavaScript before scrolling | 174 kB | 99 kB |
| JavaScript before scrolling (tried before the images had a size) | 184 kB | 187 kB |

**Limit:** Do not defer what the user sees first. Give the placeholder the final height. And fix the images first: on a short page the chart is visible at once, so it loads at once.

> **Say this in the interview:** I defer heavy parts below the first screen, and I check in the Network tab that the file really loads later.

### 4. computed() for slow template work (Render)

**Problem:** A click that has nothing to do with the products calculates the stock value of 5,000 products again.

**How to find it:** Record the click in the Performance panel, or use the profiler of Angular DevTools.

Slow:

```
@let summary = stockSummary();

protected stockSummary() {
  // sorts and formats 5,000 products
}
```

Fast:

```
@let summary = stockSummary();

protected readonly stockSummary = computed(() => {
  // the same code, but it runs again only
  // when products() changes
});
```

| Measured | Before | After |
|---|---|---|
| Click on "Tips" to next picture | 232 ms | 56 ms |
| Number formatters made by the click | 5,001 | 0 |

**Limit:** The first calculation is still slow. If that hurts, improve the calculation itself. A cheap function in a template is fine.

> **Say this in the interview:** OnPush does not help here, because the click is inside the component. computed() keeps the result until a signal it reads changes.

### 5. track by id (Render)

**Problem:** After Refresh, the API sends the same products as new objects. Angular throws away all rows and makes them again.

**How to find it:** Watch the rows in the Elements panel during Refresh. They all flash.

Slow:

```
@for (product of products(); track product) {
```

Fast:

```
@for (product of products(); track product.id) {
```

| Measured | Before | After |
|---|---|---|
| New data arrived to new picture | 977 ms | 223 ms |
| Rows made again | 5,000 | 0 |

**Limit:** If the objects stay the same, the difference is small. The id must be unique. Use $index only for lists that never change their order.

> **Say this in the interview:** I track by a unique id. Then new objects with the same id keep their rows, and Angular only changes what is different.

### 6. Virtual scroll (Render)

**Problem:** 5,000 rows are on the page, but the user sees about twelve.

**How to find it:** Count the elements: document.querySelectorAll("*").length

Slow:

```
@for (product of products(); track product.id) {
  <div class="row">…</div>
}
```

Fast:

```
<cdk-virtual-scroll-viewport itemSize="48">
  <div class="row"
    *cdkVirtualFor="let product of products();
                    trackBy: byId">…</div>
</cdk-virtual-scroll-viewport>
```

| Measured | Before | After |
|---|---|---|
| Click on "Products" to list visible | 1,101 ms | 400 ms |
| Elements on the page | 40,064 | 188 |

**Limit:** All rows need the same height. Ctrl+F finds only the rows on the page. For very large data, ask the server for one page at a time.

> **Say this in the interview:** I draw only the visible rows. But first I ask if the user needs all these records, because pages from the server are often the better answer.

### 7. Search: wait and cancel (Data)

**Problem:** Every key sends a request. The answer for "l" arrives after the answer for "laptop", so the user sees the wrong list. In the slowest version nobody sees this bug: every key blocks the page, so the requests never overtake each other.

**How to find it:** Type fast with the Network tab open, and look at the order of the answers.

Slow:

```
onSearch(text: string) {
  this.api.products(text).subscribe(
    (products) => this.show(products));
}
```

Fast:

```
this.typed.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap((text) => this.api.products(text).pipe(
    catchError(() => EMPTY),
  )),
  takeUntilDestroyed(),
).subscribe((products) => this.show(products));
```

| Measured | Before | After |
|---|---|---|
| Requests while typing "laptop" fast | 6 | 1 |
| Products shown at the end | 4,085 | 836 |
| Products that match "laptop" | 836 | 836 |
| Old requests cancelled while typing slowly | 0 | 5 |

**Limit:** After a performance fix, test the behaviour again, not only the speed. The server may still do the work of a cancelled request. Use switchMap only for reading. For saving, a cancelled request can lose data.

> **Say this in the interview:** debounceTime saves requests. switchMap makes the result correct. They solve two different problems, so I use both.

### 8. A cache with an expiry time (Data)

**Problem:** Every product page asks for the same supplier and the same category again.

**How to find it:** Open the same page twice, and look for equal requests in the Network tab.

Slow:

```
supplier(id: number) {
  return this.http.get<Supplier>(
    `/api/suppliers/${id}`);
}
```

Fast:

```
const saved = this.entries.get(url);
if (saved && saved.until > Date.now())
  return saved.data;

const data = this.http.get(url).pipe(shareReplay(1));
this.entries.set(url, {
  until: Date.now() + FIVE_MINUTES, data });
return data;
```

| Measured | Before | After |
|---|---|---|
| Open the same product a second time | 847 ms | 426 ms |
| Supplier and category requests for 5 visits | 10 | 4 |

**Limit:** Never cache stock or prices like this. Clear the cache after a change and when the user logs out.

> **Say this in the interview:** I cache data that changes rarely, and I always say how old it may be. shareReplay alone keeps an answer for ever.

### 9. A budget that stops the build (Verify)

**Problem:** Next month somebody imports the chart in the wrong place, and the app is slow again.

**How to find it:** Without a budget, nobody sees it.

Slow:

```
"maximumWarning": "2MB",
"maximumError": "3MB"
```

Fast:

```
"maximumWarning": "350kB",
"maximumError": "400kB"
```

**Limit:** A budget checks the size, not the speed. Measure real users too.

> **Say this in the interview:** I set the budget just above the size of today. Then the build fails when someone brings the problem back.

## Common mistakes

| Many people say | Better |
|---|---|
| Without trackBy, Angular always makes the whole list again. | Angular compares the objects. It makes the rows again when new objects arrive, for example after a refresh. That is why the id matters. |
| An object in a template is new on every check. | Angular keeps it until a value inside it changes. See the Angular lab in this app. |
| OnPush updates only when an input changes. | It also updates after an event in the component or its children, after markForCheck or the async pipe, and when a signal in the template changes. |
| Add OnPush everywhere. | Since Angular 22, OnPush is the default. But the update adds Eager to old components where needed, so an old app still needs a plan. |
| Never call a function in a template. | A cheap function or a signal is fine. Slow work belongs in computed() or a pure pipe. |
| private, readonly and return types make the app faster. | They make the code better. The browser never sees them. |
| Facades and mappers make the app faster. | They give the code a better structure. The app is faster only if there is less work or fewer requests. |
| Use a service worker for heavy calculations. | Use a web worker for calculations. A service worker is for caching and offline use. |
| shareReplay is a complete cache. | It keeps the answer for ever. You need an expiry time and a way to clear it. An error is not kept: the next reader asks again. |

## Next questions

**The API returns 10,000 records. What do you do?**

I ask if the user needs them all. Normally I load one page at a time, and search and sort on the server. If all rows must be in the browser, I use virtual scroll and track by id. I measure both, because 10,000 records are also a large download.

**Your component uses OnPush, but the screen does not update. Why?**

Most often, somebody changed a value inside the same object. Angular sees the same reference and skips the component. I create a new object, or I use a signal. The Angular lab in this app shows it.

**How do you know that your change really helped?**

I change one thing. I measure the production build before and after, on the same machine, several times, and I use the middle value. If the runs overlap, I do not say it is faster. After the release I look at real users.

## What to say at your level

**3 years: Show that you have done it.**

- Name four or five techniques, not fifteen.
- Give one example from your own work for each.
- Say what the user felt before and after.

**6 years: Show how you find the cause.**

- Say which tool showed you the problem.
- Explain one trade-off, for example virtual scroll and Ctrl+F.
- Give one measured result, and say how you measured it.

**10+ years: Show that the problem stays away.**

- Talk about budgets in the build and numbers from real users.
- Say what you did not fix, and why.
- Explain how you help the team to see problems early.
