import {
  CdkFixedSizeVirtualScroll,
  CdkVirtualForOf,
  CdkVirtualScrollViewport,
} from '@angular/cdk/scrolling';
import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Badge } from 'shop-ui';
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

  protected readonly products = signal<Product[]>([]);
  protected readonly search = signal('');
  protected readonly updates = signal(0);
  protected readonly tipsOpen = signal(false);

  protected readonly byId = (_: number, product: Product) => product.id;

  constructor() {
    this.load();
  }

  protected onSearch(text: string) {
    this.search.set(text);
    this.load();
  }

  protected load() {
    this.api.products(this.search()).subscribe((products) => this.show(products));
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
