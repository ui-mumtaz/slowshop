import { Component, input, model } from '@angular/core';

@Component({
  selector: 'ui-multi-select',
  styles: `
    details {
      position: relative;
    }
    summary {
      display: grid;
      align-items: center;
      list-style: none;
    }
    div {
      position: absolute;
      right: 0;
      top: 48px;
      z-index: 3;
      display: grid;
      gap: 8px;
      min-width: 200px;
      padding: 14px;
      border: 1px solid var(--line);
      border-radius: 11px;
      background: #fff;
      box-shadow: 0 12px 30px #14213d33;
    }
    label {
      display: flex;
      gap: 10px;
    }
  `,
  template: `
    <details>
      <summary class="button">
        {{ label() }}{{ chosen().length ? ' (' + chosen().length + ')' : '' }}
      </summary>
      <div>
        @for (option of options(); track option) {
          <label
            ><input
              type="checkbox"
              [checked]="chosen().includes(option)"
              (change)="toggle(option)"
            />
            {{ option }}</label
          >
        }
      </div>
    </details>
  `,
})
export class MultiSelect {
  readonly label = input.required<string>();
  readonly options = input.required<string[]>();
  readonly chosen = model<string[]>([]);

  protected toggle(option: string) {
    this.chosen.update((all) =>
      all.includes(option) ? all.filter((o) => o !== option) : [...all, option],
    );
  }
}
