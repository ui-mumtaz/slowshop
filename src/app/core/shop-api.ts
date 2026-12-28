import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  AuditEntry,
  BestSeller,
  Category,
  Customer,
  MonthSales,
  Order,
  Product,
  Supplier,
  User,
} from './models';
import { ReferenceCache } from './reference-cache';

@Injectable({ providedIn: 'root' })
export class ShopApi {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(ReferenceCache);

  products(search = '') {
    return this.http.get<Product[]>('/api/products', { params: { search } });
  }

  product(id: string) {
    return this.http.get<Product>(`/api/products/${id}`);
  }

  supplier(id: number) {
    return this.cache.get<Supplier>(`/api/suppliers/${id}`);
  }

  category(id: number) {
    return this.cache.get<Category>(`/api/categories/${id}`);
  }

  bestSellers() {
    return this.http.get<BestSeller[]>('/api/best-sellers');
  }

  sales() {
    return this.http.get<MonthSales[]>('/api/sales');
  }

  orders() {
    return this.http.get<Order[]>('/api/orders');
  }

  changeOrder(id: number, status: string, reason: string) {
    return this.http.patch<Order>(`/api/orders/${id}`, { status, reason });
  }

  customers() {
    return this.http.get<Customer[]>('/api/customers');
  }

  users() {
    return this.http.get<User[]>('/api/users');
  }

  audit() {
    return this.http.get<AuditEntry[]>('/api/audit');
  }
}
