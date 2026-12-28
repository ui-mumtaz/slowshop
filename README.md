# SlowShop Admin

An invented shop admin panel in Angular 22. It is slow on purpose. The branch `slow` has the problems, the branch `fast` fixes them one commit at a time.

**Online demo:** https://ui-mumtaz.github.io/slowshop/ (slow version, fast version and interview guide)

All data is invented, and the delays of the fake API are artificial.

```
npm install
npm run api      # fake API on port 3000
npm start        # app on port 4200, in a second terminal
```

## Measure it yourself

```
git branch slow origin/slow   # once, after cloning
npm run versions   # builds every version (needs Git tags)
npm run measure    # 5 runs in the installed Chrome, writes results/
```

The numbers are in `results/RESULTS.md`, the interview answers in `INTERVIEW-TIPS.md`.
`node tools/build-demo.mjs` builds the online demo into `site/`.
