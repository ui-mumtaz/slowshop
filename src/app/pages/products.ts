import {
  CdkFixedSizeVirtualScroll,
  CdkVirtualForOf,
  CdkVirtualScrollViewport,
} from '@angular/cdk/scrolling';
import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  merge,
  startWith,
  Subject,
  switchMap,
} from 'rxjs';
import { Badge, Notifier } from 'shop-ui';
import { Product } from '../core/models';
import { ShopApi } from '../core/shop-api';

@Component({
  selector: 'app-products',
  imports: [
    Badge,
    CdkFixedSizeVirtualScroll,
    CdkVirtualForOf,
    CdkVirtualScrollViewport,
    CurrencyPipe,
    RouterLink,
  ],
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products {
  private readonly api = inject(ShopApi);
  private readonly notifier = inject(Notifier);
  private readonly typed = new Subject<string>();
  private readonly refresh = new Subject<void>();

  protected readonly products = signal<Product[]>([]);
  protected readonly search = signal('');
  protected readonly updates = signal(0);
  protected readonly tipsOpen = signal(false);

  protected readonly byId = (_: number, product: Product) => product.id;

  constructor() {
    const typed = this.typed.pipe(debounceTime(300), distinctUntilChanged());
    merge(typed, this.refresh)
      .pipe(
        startWith(''),
        // A new request cancels the old one, so an old answer can never come last.
        switchMap(() => this.request()),
        takeUntilDestroyed(),
      )
      .subscribe((products) => this.show(products));
  }

  protected onSearch(text: string) {
    this.search.set(text);
    this.typed.next(text);
  }

  protected load() {
    this.refresh.next();
  }

  private request() {
    // The error stays in here. Outside, one failed request would end the search for ever.
    return this.api.products(this.search()).pipe(
      catchError(() => {
        this.notifier.show('The products did not load. Please try again.');
        return EMPTY;
      }),
    );
  }

  private show(products: Product[]) {
    this.products.set(products);
    this.updates.update((n) => n + 1);
  }

  /** Runs again only when the products change. */
  protected readonly stockSummary = computed(() => {
    const money = (value: number) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

    const sorted = [...this.products()].sort((a, b) => a.name.localeCompare(b.name));
    const rows = sorted.map((p) => ({
      ...p,
      value: p.price * p.stock,
      label: money(p.price * p.stock),
    }));
    const top = rows.reduce((best, row) => (row.value > best.value ? row : best), rows[0]);

    return {
      total: money(rows.reduce((sum, row) => sum + row.value, 0)),
      low: rows.filter((row) => row.stock < 10).length,
      top: top ? `${top.name} (${top.label})` : '',
    };
  });
}
