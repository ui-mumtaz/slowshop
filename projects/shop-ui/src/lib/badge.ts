import { Component, input } from '@angular/core';

export type Tone = 'info' | 'good' | 'warn' | 'bad' | 'quiet';

@Component({
  selector: 'ui-badge',
  host: { '[class]': 'tone()' },
  styles: `
    :host {
      display: inline-block;
      padding: 1px 10px;
      border-radius: 99px;
      font-size: 14px;
      font-weight: 600;
    }
    :host(.info) {
      background: #e0f4f8;
      color: #0b5568;
    }
    :host(.good) {
      background: #dcfce7;
      color: #166534;
    }
    :host(.warn) {
      background: #fef3c7;
      color: #92400e;
    }
    :host(.bad) {
      background: #fee2e2;
      color: #991b1b;
    }
    :host(.quiet) {
      background: #e9edf5;
      color: #46506b;
    }
  `,
  template: `<ng-content />`,
})
export class Badge {
  readonly tone = input<Tone>('info');
}
