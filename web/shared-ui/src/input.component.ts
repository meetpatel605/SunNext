import { Component, forwardRef, Input } from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'

@Component({
  selector: 'sn-input',
  standalone: true,
  template: `
    <label class="field" [attr.for]="controlId">
      <span>{{ label }}</span>
      <input
        [id]="controlId"
        [type]="type"
        [value]="value"
        [required]="required"
        [attr.autocomplete]="autocomplete"
        [disabled]="disabled"
        (input)="handleInput($event)"
        (blur)="handleBlur()"
      />
    </label>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent implements ControlValueAccessor {
  @Input({ required: true }) controlId = ''
  @Input({ required: true }) label = ''
  @Input() type = 'text'
  @Input() required = false
  @Input() autocomplete = ''

  protected value = ''
  protected disabled = false
  private onChange: (value: string) => void = () => {}
  private onTouched: () => void = () => {}

  writeValue(value: string | null): void {
    this.value = value ?? ''
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled
  }

  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value
    this.onChange(this.value)
  }

  protected handleBlur(): void {
    this.onTouched()
  }
}
