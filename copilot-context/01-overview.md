# Overview

SlowShop Admin is an invented shop admin panel. It is slow on purpose and is used to teach Angular performance.

- **Angular 22**, standalone components, signals, zoneless, `OnPush` (both are the defaults).
- `src/app/pages/`: one file or a small group of files for each page.
- `src/app/core/`: types and the API service.
- `projects/shop-ui/`: the component library. It knows nothing about the shop.
- `api/`: fake API in plain Node. `shop.mjs` has the rules, `data.mjs` the invented data.
- `measure/`: the measuring script. `results/`: its output.

Branches: `slow` is the starting point and never changes. `fast` has one commit for each fix.
