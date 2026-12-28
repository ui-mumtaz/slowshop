import { Component, computed, input, output } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox';
  value: string | number | boolean;
  options?: string[];
  required?: boolean;
  min?: number;
}

/** Builds a complete form from a list of fields. */
@Component({
  selector: 'ui-form',
  imports: [ReactiveFormsModule],
  styles: `
    form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 20px;
    }
    label {
      display: grid;
      gap: 6px;
      font-weight: 600;
    }
    label.check {
      grid-template-columns: auto 1fr;
      align-items: center;
      justify-content: start;
    }
    .check input {
      width: 20px;
      height: 20px;
    }
    small {
      color: #991b1b;
    }
    footer {
      grid-column: 1 / -1;
    }
    @media (max-width: 720px) {
      form {
        grid-template-columns: 1fr;
      }
    }
  `,
  template: `
    <form [formGroup]="form()" (ngSubmit)="saved.emit(form().getRawValue())">
      @for (field of fields(); track field.key) {
        <label [class.check]="field.type === 'checkbox'">
          @if (field.type === 'checkbox') {
            <input type="checkbox" [formControlName]="field.key" /> {{ field.label }}
          } @else {
            {{ field.label }}
            @if (field.type === 'select') {
              <select [formControlName]="field.key">
                @for (option of field.options; track option) {
                  <option>{{ option }}</option>
                }
              </select>
            } @else {
              <input [type]="field.type" [formControlName]="field.key" />
            }
            @if (form().controls[field.key].invalid && form().controls[field.key].dirty) {
              <small>Please check this field.</small>
            }
          }
        </label>
      }
      <footer>
        <button class="button primary">{{ submitText() }}</button>
      </footer>
    </form>
  `,
})
export class Form {
  readonly fields = input.required<Field[]>();
  readonly submitText = input('Save');
  readonly saved = output<Record<string, unknown>>();

  protected readonly form = computed(() => {
    const controls: Record<string, FormControl> = {};
    for (const field of this.fields()) {
      const rules: ValidatorFn[] = [];
      if (field.required) rules.push(Validators.required);
      if (field.type === 'email') rules.push(Validators.email);
      if (field.min !== undefined) rules.push(Validators.min(field.min));
      controls[field.key] = new FormControl(field.value, { nonNullable: true, validators: rules });
    }
    return new FormGroup(controls);
  });
}
