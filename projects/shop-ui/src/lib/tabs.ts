import { Component, ElementRef, inject, input, model } from '@angular/core';

export interface Tab {
  id: string;
  label: string;
  count?: number;
}

@Component({
  selector: 'ui-tabs',
  styles: `
    div {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 16px;
      border-bottom: 1px solid var(--line);
    }
    button {
      padding: 10px 14px;
      border: 0;
      border-bottom: 3px solid transparent;
      background: none;
      color: var(--soft);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    button[aria-selected='true'] {
      border-color: var(--brand);
      color: var(--ink);
    }
  `,
  template: `
    <div role="tablist">
      @for (tab of tabs(); track tab.id; let i = $index) {
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab.id === active()"
          [tabindex]="tab.id === active() ? 0 : -1"
          (click)="active.set(tab.id)"
          (keydown.arrowRight)="move(i + 1)"
          (keydown.arrowLeft)="move(i - 1)"
        >
          {{ tab.label }}
          @if (tab.count !== undefined) {
            ({{ tab.count }})
          }
        </button>
      }
    </div>
  `,
})
export class Tabs {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly tabs = input.required<Tab[]>();
  readonly active = model.required<string>();

  protected move(index: number) {
    const next = (index + this.tabs().length) % this.tabs().length;
    this.active.set(this.tabs()[next].id);
    this.host.nativeElement.querySelectorAll('button')[next].focus();
  }
}
