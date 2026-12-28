import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-card',
  styles: `
    :host {
      display: block;
      padding: 20px;
      background: #fff;
      border: 1px solid var(--line);
      border-radius: 14px;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }
    h2 {
      margin: 0;
      font-size: 19px;
    }
  `,
  template: `
    @if (title()) {
      <header>
        <h2>{{ title() }}</h2>
        <ng-content select="[actions]" />
      </header>
    }
    <ng-content />
  `,
})
export class Card {
  readonly title = input('');
}
