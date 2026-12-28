export interface Product {
  id: number;
  name: string;
  category: string;
  categoryId: number;
  supplierId: number;
  price: number;
  stock: number;
  sold: number;
  rating: number;
}

export interface Supplier {
  id: number;
  name: string;
  country: string;
  rating: number;
}

export interface Category {
  id: number;
  name: string;
  returnDays: number;
}

export interface BestSeller {
  id: number;
  name: string;
  image: string;
  price: number;
  sold: number;
}

export interface MonthSales {
  month: string;
  sales: number;
  orders: number;
}

export interface Order {
  id: number;
  customer: string;
  date: string;
  total: number;
  items: number;
  status: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  country: string;
  orders: number;
  spent: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  lastLogin: string;
  active: boolean;
}

export interface AuditEntry {
  id: number;
  date: string;
  user: string;
  action: string;
  target: string;
}
