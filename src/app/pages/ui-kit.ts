import { Component, inject, signal, viewChild } from '@angular/core';
import { Badge, Card, Dialog, MultiSelect, Notifier, Stat, Tabs, Tone } from 'shop-ui';

@Component({
  selector: 'app-ui-kit',
  imports: [Badge, Card, Dialog, MultiSelect, Stat, Tabs],
  styles: `
    .line {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }
    ui-stat {
      min-width: 220px;
    }
  `,
  template: `
    <header class="head"><h1>UI kit</h1></header>
    <div class="stack">
      <ui-card title="Badges">
        <div class="line">
          @for (tone of tones; track tone) {
            <ui-badge [tone]="tone">{{ tone }}</ui-badge>
          }
        </div>
      </ui-card>
      <ui-card title="Buttons, dialogs and messages">
        <div class="line">
          <button class="button primary" (click)="notifier.show('This is a message.')">
            Show a message
          </button>
          <button class="button" (click)="dialog().open()">Ask for a reason</button>
          <ui-multi-select
            label="Colours"
            [options]="['Cyan', 'Violet', 'Navy']"
            [(chosen)]="chosen"
          />
        </div>
      </ui-card>
      <ui-card title="Numbers">
        <div class="line">
          <ui-stat label="Going up" value="1,204" [change]="4" />
          <ui-stat label="Going down" value="318" [change]="-3" />
        </div>
      </ui-card>
      <ui-card title="Tabs">
        <ui-tabs [tabs]="tabs" [(active)]="tab" />
        <p>Open tab: {{ tab() }}</p>
      </ui-card>
    </div>
    <ui-dialog title="Why?" [reason]="true" (confirmed)="notifier.show('Your reason: ' + $event)">
      <p>This dialog wants at least five letters.</p>
    </ui-dialog>
  `,
})
export class UiKit {
  protected readonly notifier = inject(Notifier);
  protected readonly dialog = viewChild.required(Dialog);
  protected readonly tones: Tone[] = ['info', 'good', 'warn', 'bad', 'quiet'];
  protected readonly chosen = signal<string[]>([]);
  protected readonly tab = signal('one');
  protected readonly tabs = [
    { id: 'one', label: 'One' },
    { id: 'two', label: 'Two' },
    { id: 'three', label: 'Three' },
  ];
}
