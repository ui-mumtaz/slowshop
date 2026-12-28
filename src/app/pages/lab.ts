import { Component, DoCheck, input, OnChanges, signal } from '@angular/core';
import { Card } from 'shop-ui';

/** Counts how often the parent was checked, and how often a new object arrived. */
@Component({
  selector: 'app-style-probe',
  template: `
    <p>
      Checks: <b id="checks">{{ checks() }}</b>. New objects: <b id="objects">{{ objects() }}</b>.
    </p>
  `,
})
export class StyleProbe implements DoCheck, OnChanges {
  readonly look = input.required<{ color: string; size: number }>();
  protected readonly checks = signal(0);
  protected readonly objects = signal(0);

  ngDoCheck() {
    this.checks.update((n) => n + 1);
  }

  ngOnChanges() {
    this.objects.update((n) => n + 1);
  }
}

/** An OnPush component. OnPush is the default since Angular 22. */
@Component({
  selector: 'app-price-tag',
  template: `<p>
    Price in the child: <b id="child-price">{{ product().price }}</b>
  </p>`,
})
export class PriceTag {
  readonly product = input.required<{ price: number }>();
}

@Component({
  selector: 'app-lab',
  imports: [Card, PriceTag, StyleProbe],
  template: `
    <header class="head"><h1>Angular lab</h1></header>
    <div class="stack">
      <ui-card title="Does an object in the template make a new object on every check?">
        <app-style-probe [look]="{ color: color(), size: 16 }" />
        <p>Clicks: {{ clicks() }}. Colour: {{ color() }}.</p>
        <button class="button" id="same" (click)="clicks.set(clicks() + 1)">
          Check again, same values
        </button>
        <button class="button" id="color" (click)="nextColor()">Change the colour</button>
      </ui-card>

      <ui-card title="OnPush: why does the screen not change?">
        <app-price-tag [product]="product()" />
        <p>
          Real price in the object: <b id="real-price">{{ product().price }}</b>
        </p>
        <button class="button" id="mutate" (click)="changeInside()">
          Change the price inside the object
        </button>
        <button class="button" id="replace" (click)="replace()">Give a new object</button>
      </ui-card>
    </div>
  `,
})
export class Lab {
  protected readonly clicks = signal(0);
  protected readonly color = signal('cyan');
  protected readonly product = signal({ price: 100 });

  protected nextColor() {
    this.color.update((c) => (c === 'cyan' ? 'violet' : 'cyan'));
  }

  protected changeInside() {
    this.product().price += 10; // Wrong on purpose: the object stays the same.
  }

  protected replace() {
    this.product.update((p) => ({ ...p, price: p.price + 10 }));
  }
}
