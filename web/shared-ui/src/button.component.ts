import { Component, Input } from '@angular/core'

@Component({
  selector: 'sn-button',
  standalone: true,
  template: `
    <button
      [attr.type]="type"
      [class]="'button button-' + variant"
      [disabled]="disabled"
    >
      <ng-content />
    </button>
  `,
})
export class ButtonComponent {
  @Input() type: 'button' | 'submit' = 'button'
  @Input() variant: 'primary' | 'secondary' = 'primary'
  @Input() disabled = false
}
