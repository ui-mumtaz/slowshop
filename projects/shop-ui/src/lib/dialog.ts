import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';

/** A question before an important action. With `reason`, the user must write why. */
@Component({
  selector: 'ui-dialog',
  styles: `
    dialog {
      width: min(460px, 92vw);
      padding: 24px;
      border: 0;
      border-radius: 16px;
      color: var(--ink);
      box-shadow: 0 30px 80px #14213d66;
    }
    dialog::backdrop {
      background: #14213d99;
    }
    h2 {
      margin: 0 0 8px;
    }
    textarea {
      width: 100%;
      min-height: 90px;
      padding: 10px 14px;
      border: 1px solid #c5cede;
      border-radius: 9px;
      font: inherit;
    }
    footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 18px;
    }
  `,
  template: `
    <dialog #dialog aria-labelledby="ui-dialog-title">
      <h2 id="ui-dialog-title">{{ title() }}</h2>
      <ng-content />
      @if (reason()) {
        <label>
          Reason
          <textarea [value]="text()" (input)="text.set($any($event.target).value)"></textarea>
        </label>
      }
      <footer>
        <button type="button" class="button" (click)="dialog.close()">Cancel</button>
        <button type="button" class="button primary" [disabled]="!ready()" (click)="confirm()">
          {{ confirmText() }}
        </button>
      </footer>
    </dialog>
  `,
})
export class Dialog {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  readonly title = input.required<string>();
  readonly confirmText = input('Confirm');
  readonly reason = input(false);
  readonly confirmed = output<string>();

  protected readonly text = signal('');
  protected readonly ready = computed(() => !this.reason() || this.text().trim().length >= 5);

  open() {
    this.text.set('');
    this.dialog().nativeElement.showModal();
  }

  protected confirm() {
    this.dialog().nativeElement.close();
    this.confirmed.emit(this.text().trim());
  }
}
