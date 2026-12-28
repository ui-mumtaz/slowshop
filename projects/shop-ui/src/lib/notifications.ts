import { Component, inject, Injectable, signal } from '@angular/core';

export interface Message {
  id: number;
  text: string;
}

@Injectable({ providedIn: 'root' })
export class Notifier {
  private nextId = 1;
  private readonly list = signal<Message[]>([]);
  readonly messages = this.list.asReadonly();

  show(text: string, milliseconds = 4000) {
    const id = this.nextId++;
    this.list.update((all) => [...all, { id, text }]);
    setTimeout(() => this.close(id), milliseconds);
  }

  close(id: number) {
    this.list.update((all) => all.filter((m) => m.id !== id));
  }
}

@Component({
  selector: 'ui-notifications',
  styles: `
    :host {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 5;
      display: grid;
      gap: 10px;
    }
    p {
      display: flex;
      align-items: center;
      gap: 14px;
      margin: 0;
      padding: 12px 18px;
      border-radius: 11px;
      background: #14213d;
      color: #fff;
      box-shadow: 0 12px 30px #14213d55;
    }
    button {
      border: 0;
      background: none;
      color: #9fe8f5;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
  `,
  template: `
    <div role="status">
      @for (message of notifier.messages(); track message.id) {
        <p>
          {{ message.text }}
          <button type="button" (click)="notifier.close(message.id)">Close</button>
        </p>
      }
    </div>
  `,
})
export class Notifications {
  protected readonly notifier = inject(Notifier);
}
