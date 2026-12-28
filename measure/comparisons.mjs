// Every fix is compared with the version directly before it.
const step = (id, before, after, ...tests) => ({ id, before, after, tests });

export const COMPARISONS = [
  step('1 Lazy routes', 'slow', 'fix-1-lazy-routes', 'load'),
  step('1b Library without side effects', 'fix-1-lazy-routes', 'fix-1b-library', 'load'),
  step('2a Smaller image files', 'fix-1b-library', 'fix-2a-image-files', 'load'),
  step('2b NgOptimizedImage', 'fix-2a-image-files', 'fix-2b-optimized-image', 'load'),
  step('3 Defer the chart', 'fix-2b-optimized-image', 'fix-3-defer-chart', 'load'),
  step('4 computed()', 'fix-3-defer-chart', 'fix-4-computed', 'click'),
  step('5 track by id', 'fix-4-computed', 'fix-5-track-id', 'refresh'),
  step('6 Virtual scroll', 'fix-5-track-id', 'fix-6-virtual-scroll', 'open'),
  step('7 Search', 'fix-6-virtual-scroll', 'fix-7-search', 'search'),
  step('8 Cache', 'fix-7-search', 'fix-8-cache', 'tour'),
  // `@defer` on a short page: the chart is visible at once, so nothing is saved.
  step('Trap: @defer too early', 'fix-1-lazy-routes', 'trap-defer-too-early', 'load'),
  step(
    'All fixes together',
    'slow',
    'fix-8-cache',
    'load',
    'click',
    'refresh',
    'open',
    'search',
    'tour',
  ),
];

export const TAGS = [...new Set(COMPARISONS.flatMap((c) => [c.before, c.after]))];
