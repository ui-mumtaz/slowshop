import { Column, Tone } from 'shop-ui';
import { Order } from '../core/models';

const TONES: Record<string, Tone> = {
  Paid: 'info',
  Packed: 'warn',
  Sent: 'info',
  Delivered: 'good',
  Cancelled: 'bad',
};
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const orderColumns: Column<Order>[] = [
  { key: 'id', title: 'Order', value: (o) => o.id },
  { key: 'date', title: 'Date', value: (o) => o.date },
  { key: 'customer', title: 'Customer', value: (o) => o.customer },
  { key: 'items', title: 'Items', value: (o) => o.items },
  { key: 'total', title: 'Total', value: (o) => o.total, text: (o) => money.format(o.total) },
  { key: 'status', title: 'Status', value: (o) => o.status, tone: (o) => TONES[o.status] },
];
