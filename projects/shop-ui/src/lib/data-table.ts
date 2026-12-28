import { Component, computed, input, output, signal } from '@angular/core';
import { Badge, Tone } from './badge';

export interface Column<T> {
  key: string;
  title: string;
  value: (row: T) => string | number;
  /** The text on the screen, when it differs from the value for sorting. */
  text?: (row: T) => string;
  tone?: (row: T) => Tone;
}

@Component({
  selector: 'ui-data-table',
  imports: [Badge],
  styles: `
    :host {
      display: block;
      overflow-x: auto;
    }
    th button {
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 14px;
      color: var(--soft);
    }
    .action {
      text-align: right;
    }
  `,
  template: `
    <table>
      <thead>
        <tr>
          @for (column of columns(); track column.key) {
            <th
              [attr.aria-sort]="
                sortKey() === column.key ? (up() ? 'ascending' : 'descending') : null
              "
            >
              <button type="button" (click)="sortBy(column.key)">
                {{ column.title }}{{ sortKey() === column.key ? (up() ? ' ↑' : ' ↓') : '' }}
              </button>
            </th>
          }
          @if (action()) {
            <th><span class="hidden">Action</span></th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of pageRows(); track row.id) {
          <tr>
            @for (column of columns(); track column.key) {
              <td>
                @if (column.tone; as tone) {
                  <ui-badge [tone]="tone(row)">{{ show(column, row) }}</ui-badge>
                } @else {
                  {{ show(column, row) }}
                }
              </td>
            }
            @if (action()) {
              <td class="action">
                <button type="button" class="button small" (click)="picked.emit(row)">
                  {{ action() }}
                </button>
              </td>
            }
          </tr>
        } @empty {
          <tr>
            <td [attr.colspan]="columns().length + 1">Nothing found.</td>
          </tr>
        }
      </tbody>
    </table>
    @if (pages() > 1) {
      <footer>
        <span>Page {{ page() + 1 }} of {{ pages() }}</span>
        <button
          type="button"
          class="button small"
          [disabled]="page() === 0"
          (click)="wanted.set(page() - 1)"
        >
          Previous
        </button>
        <button
          type="button"
          class="button small"
          [disabled]="page() + 1 === pages()"
          (click)="wanted.set(page() + 1)"
        >
          Next
        </button>
      </footer>
    }
  `,
})
export class DataTable<T extends { id: number }> {
  readonly rows = input.required<T[]>();
  readonly columns = input.required<Column<T>[]>();
  readonly action = input('');
  readonly pageSize = input(12);
  readonly picked = output<T>();

  protected readonly sortKey = signal('');
  protected readonly up = signal(true);
  protected readonly wanted = signal(0);

  protected readonly pages = computed(() =>
    Math.max(1, Math.ceil(this.rows().length / this.pageSize())),
  );
  protected readonly page = computed(() => Math.min(this.wanted(), this.pages() - 1));
  private readonly sorted = computed(() => {
    const column = this.columns().find((c) => c.key === this.sortKey());
    if (!column) return this.rows();
    const direction = this.up() ? 1 : -1;
    return [...this.rows()].sort((a, b) => {
      const x = column.value(a);
      const y = column.value(b);
      return (
        direction *
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y)))
      );
    });
  });
  protected readonly pageRows = computed(() => {
    const start = this.page() * this.pageSize();
    return this.sorted().slice(start, start + this.pageSize());
  });

  protected show(column: Column<T>, row: T) {
    return column.text?.(row) ?? column.value(row);
  }

  protected sortBy(key: string) {
    this.up.set(this.sortKey() === key ? !this.up() : true);
    this.sortKey.set(key);
  }
}
