# Plan: make SlowShop fast

Order: Measure, Load, Render, Data, Verify.

1. Load: lazy routes, `@defer`, images.
2. Render: `computed()`, `track`, virtual scroll. `track` comes before virtual scroll, because with few rows on the page its effect is hard to see.
3. Data: search, cache.
4. Verify: a budget that breaks the build.
