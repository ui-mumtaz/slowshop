# Products page

- Loads all 5,000 products and shows them in one list.
- Search asks the API. A short text is answered later than a long text (see `api/shop.mjs`).
- Refresh loads the same data again. The API always sends new objects.
- The summary shows the stock value, the low stock count and the highest stock value.
- `data-updates` counts how often a new list was shown. The measuring script waits for it.
