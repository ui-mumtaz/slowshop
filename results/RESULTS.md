# Results

Written by `measure/table.mjs`. Do not edit by hand.

Production builds, 2026-12-28, Chrome/159.0.8154.113, Node v22.23.4, 12th Gen Intel(R) Core(TM) i7-1265U, screen 1280 x 800.
Network: 10 Mbit/s, 40 ms delay (only for the loading test). Processor: normal speed of this computer. 5 runs, the middle value counts. Other computers give other numbers.

"clear" means: all runs after the fix are on one side of all runs before it. "not clear" means: the runs overlap, so we claim nothing.

## 1 Lazy routes

`slow` compared with `fix-1-lazy-routes`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Initial size in `ng build` | 588.81 kB | 583.31 kB | changed | build output |
| JavaScript before scrolling | 187 kB | 184 kB | clear | 187, 187, 187, 187, 187 / 184, 184, 184, 184, 184 |
| Images before scrolling | 2,658 kB | 2,658 kB | same | 2658, 2658, 2658, 2658, 2658 / 2658, 2658, 2658, 2658, 2658 |
| Main content visible (LCP) | 704 ms | 668 ms | not clear | 704, 640, 772, 656, 844 / 668, 668, 668, 668, 716 |
| Page movement (CLS) | 0.253 | 0.253 | same | 0.23, 0.253, 0.253, 0.253, 0.253 / 0.253, 0.23, 0.253, 0.253, 0.253 |

## 1b Library without side effects

`fix-1-lazy-routes` compared with `fix-1b-library`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Initial size in `ng build` | 583.31 kB | 531.79 kB | changed | build output |
| JavaScript before scrolling | 184 kB | 172 kB | clear | 184, 184, 184, 184, 184 / 172, 172, 172, 172, 172 |
| Images before scrolling | 2,658 kB | 2,658 kB | same | 2658, 2658, 2658, 2658, 2658 / 2658, 2658, 2658, 2658, 2658 |
| Main content visible (LCP) | 684 ms | 672 ms | not clear | 756, 680, 852, 652, 684 / 800, 628, 656, 836, 672 |
| Page movement (CLS) | 0.253 | 0.253 | same | 0.253, 0.253, 0.23, 0.253, 0.23 / 0.253, 0.253, 0.253, 0.23, 0.253 |

## 2a Smaller image files

`fix-1b-library` compared with `fix-2a-image-files`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Initial size in `ng build` | 531.79 kB | 531.80 kB | changed | build output |
| JavaScript before scrolling | 172 kB | 172 kB | same | 172, 172, 172, 172, 172 / 172, 172, 172, 172, 172 |
| Images before scrolling | 2,658 kB | 183 kB | clear | 2658, 2658, 2658, 2658, 2658 / 183, 183, 183, 183, 183 |
| Main content visible (LCP) | 708 ms | 504 ms | clear | 992, 708, 716, 692, 656 / 540, 504, 480, 464, 568 |
| Page movement (CLS) | 0.253 | 0.253 | same | 0.253, 0.253, 0.253, 0.253, 0.253 / 0.253, 0.253, 0.253, 0.253, 0.253 |

## 2b NgOptimizedImage

`fix-2a-image-files` compared with `fix-2b-optimized-image`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Initial size in `ng build` | 531.80 kB | 538.23 kB | changed | build output |
| JavaScript before scrolling | 172 kB | 174 kB | clear | 172, 172, 172, 172, 172 / 174, 174, 174, 174, 174 |
| Images before scrolling | 183 kB | 120 kB | clear | 183, 183, 183, 183, 183 / 120, 120, 120, 120, 120 |
| Main content visible (LCP) | 552 ms | 540 ms | not clear | 524, 664, 552, 592, 512 / 652, 540, 500, 576, 540 |
| Page movement (CLS) | 0.253 | 0 | clear | 0.253, 0.23, 0.23, 0.253, 0.253 / 0, 0, 0, 0, 0 |

## 3 Defer the chart

`fix-2b-optimized-image` compared with `fix-3-defer-chart`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Initial size in `ng build` | 538.23 kB | 318.81 kB | changed | build output |
| JavaScript before scrolling | 174 kB | 99 kB | clear | 174, 174, 174, 174, 174 / 99, 99, 99, 99, 99 |
| Images before scrolling | 120 kB | 120 kB | same | 120, 120, 120, 120, 120 / 120, 120, 120, 120, 120 |
| Main content visible (LCP) | 568 ms | 504 ms | not clear | 596, 568, 572, 544, 552 / 512, 504, 488, 500, 652 |
| Page movement (CLS) | 0 | 0 | same | 0, 0, 0, 0, 0 / 0, 0, 0, 0, 0 |

## 4 computed()

`fix-3-defer-chart` compared with `fix-4-computed`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Click on "Tips" to next picture | 232 ms | 56 ms | clear | 336, 232, 232, 224, 192 / 48, 64, 56, 64, 40 |
| Number formatters made by the click | 5,001 | 0 | changed | counted once |

## 5 track by id

`fix-4-computed` compared with `fix-5-track-id`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| New data arrived to new picture | 977 ms | 223 ms | clear | 935, 844, 1055, 977, 1394 / 282, 223, 181, 306, 167 |
| Rows made again | 5,000 | 0 | changed | counted once |

## 6 Virtual scroll

`fix-5-track-id` compared with `fix-6-virtual-scroll`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Click on "Products" to list visible | 1,101 ms | 400 ms | clear | 1076, 1085, 1113, 1101, 1146 / 374, 397, 400, 479, 436 |
| Elements on the page | 40,064 | 188 | changed | counted once |

## 7 Search

`fix-6-virtual-scroll` compared with `fix-7-search`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Requests while typing "laptop" fast | 6 | 1 | changed | counted once |
| Products shown at the end | 4,085 | 836 | changed | counted once |
| Products that match "laptop" | 836 | 836 | same | counted once |
| Requests while typing slowly | 6 | 6 | same | counted once |
| Old requests cancelled while typing slowly | 0 | 5 | changed | counted once |

## 8 Cache

`fix-7-search` compared with `fix-8-cache`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Open the same product a second time | 847 ms | 426 ms | clear | 840, 850, 865, 845, 847 / 426, 423, 434, 436, 420 |
| Supplier and category requests for 5 visits | 10 | 4 | changed | counted once |

## Trap: @defer too early

`fix-1-lazy-routes` compared with `trap-defer-too-early`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Initial size in `ng build` | 583.31 kB | 363.62 kB | changed | build output |
| JavaScript before scrolling | 184 kB | 187 kB | clear | 184, 184, 184, 184, 184 / 187, 187, 187, 187, 187 |
| Images before scrolling | 2,658 kB | 2,658 kB | same | 2658, 2658, 2658, 2658, 2658 / 2658, 2658, 2658, 2658, 2658 |
| Main content visible (LCP) | 680 ms | 904 ms | clear | 868, 872, 680, 644, 660 / 880, 892, 936, 904, 904 |
| Page movement (CLS) | 0.253 | 0.23 | not clear | 0.23, 0.253, 0.23, 0.253, 0.253 / 0.253, 0.253, 0.23, 0.23, 0.23 |

## All fixes together

`slow` compared with `fix-8-cache`

| What | Before | After | Difference | All runs, before / after |
|---|---|---|---|---|
| Initial size in `ng build` | 588.81 kB | 336.08 kB | changed | build output |
| JavaScript before scrolling | 187 kB | 104 kB | clear | 187, 187, 187, 187, 187 / 104, 104, 104, 104, 104 |
| Images before scrolling | 2,658 kB | 120 kB | clear | 2658, 2658, 2658, 2658, 2658 / 120, 120, 120, 120, 120 |
| Main content visible (LCP) | 696 ms | 440 ms | clear | 676, 696, 792, 696, 736 / 480, 420, 436, 440, 500 |
| Page movement (CLS) | 0.253 | 0 | clear | 0.23, 0.253, 0.253, 0.253, 0.253 / 0, 0, 0, 0, 0 |
| Click on "Tips" to next picture | 200 ms | 32 ms | clear | 224, 176, 208, 200, 200 / 16, 24, 32, 32, 32 |
| Number formatters made by the click | 5,001 | 0 | changed | counted once |
| New data arrived to new picture | 840 ms | 196 ms | clear | 901, 819, 871, 840, 825 / 162, 155, 226, 196, 295 |
| Rows made again | 5,000 | 0 | changed | counted once |
| Click on "Products" to list visible | 1,106 ms | 478 ms | clear | 1063, 1106, 1488, 1089, 1406 / 436, 501, 478, 556, 410 |
| Elements on the page | 40,064 | 188 | changed | counted once |
| Requests while typing "laptop" fast | 6 | 1 | changed | counted once |
| Products shown at the end | 4,085 | 836 | changed | counted once |
| Products that match "laptop" | 836 | 836 | same | counted once |
| Requests while typing slowly | 6 | 6 | same | counted once |
| Old requests cancelled while typing slowly | 0 | 5 | changed | counted once |
| Open the same product a second time | 881 ms | 434 ms | clear | 878, 864, 881, 927, 898 / 421, 434, 422, 441, 437 |
| Supplier and category requests for 5 visits | 10 | 4 | changed | counted once |
