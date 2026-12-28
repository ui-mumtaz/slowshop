import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-stat',
  styles: `
    :host {
      display: block;
      padding: 16px 20px;
      background: #fff;
      border: 1px solid var(--line);
      border-radius: 14px;
    }
    span {
      color: var(--soft);
    }
    strong {
      display: block;
      font-size: 26px;
      line-height: 1.3;
    }
    small {
      color: #166534;
      font-size: 14px;
      font-weight: 600;
    }
    small.down {
      color: #991b1b;
    }
  `,
  template: `
    <span>{{ label() }}</span>
    <strong>{{ value() }}</strong>
    @if (change(); as c) {
      <small [class.down]="c < 0">{{ c > 0 ? '+' : '' }}{{ c }}% since last month</small>
    }
  `,
})
export class Stat {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly change = input(0);
}
