import { CurrencyPipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { Category, Product, Supplier } from '../core/models';
import { ShopApi } from '../core/shop-api';

interface Details {
  product: Product;
  supplier: Supplier;
  category: Category;
}

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink],
  styles: `
    dl {
      display: grid;
      grid-template-columns: 180px 1fr;
      gap: 12px;
      margin: 0;
    }
    dt {
      color: var(--soft);
    }
    dd {
      margin: 0;
      font-weight: 600;
    }
  `,
  template: `
    <p><a routerLink="/products">Back to products</a></p>
    @if (details(); as d) {
      <h1>{{ d.product.name }}</h1>
      <p class="muted">Product {{ d.product.id }}</p>
      <dl class="card">
        <dt>Price</dt>
        <dd>{{ d.product.price | currency }}</dd>
        <dt>In stock</dt>
        <dd>{{ d.product.stock }}</dd>
        <dt>Supplier</dt>
        <dd>{{ d.supplier.name }}, {{ d.supplier.country }}</dd>
        <dt>Category</dt>
        <dd>{{ d.category.name }}</dd>
        <dt>Return time</dt>
        <dd>{{ d.category.returnDays }} days</dd>
      </dl>
    } @else {
      <p class="muted">Loading product…</p>
    }
  `,
})
export class ProductDetail implements OnInit {
  private readonly api = inject(ShopApi);

  readonly id = input.required<string>();
  protected readonly details = signal<Details | undefined>(undefined);

  ngOnInit() {
    this.api
      .product(this.id())
      .pipe(
        switchMap((product) =>
          forkJoin({
            product: of(product),
            supplier: this.api.supplier(product.supplierId),
            category: this.api.category(product.categoryId),
          }),
        ),
      )
      .subscribe((details) => this.details.set(details));
  }
}
