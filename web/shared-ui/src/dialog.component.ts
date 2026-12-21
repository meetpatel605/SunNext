import { Component, EventEmitter, HostListener, Input, OnDestroy, Output } from '@angular/core'

@Component({
  selector: 'sn-dialog',
  standalone: true,
  template: `
    @if (open) {
      <div class="dialog-backdrop" role="presentation" (click)="close()">
        <section
          class="dialog"
          role="dialog"
          aria-modal="true"
          [attr.aria-labelledby]="titleId"
          (click)="$event.stopPropagation()"
        >
          <button class="dialog-close" type="button" (click)="close()" aria-label="Close">×</button>
          <h2 [id]="titleId">{{ title }}</h2>
          <ng-content />
        </section>
      </div>
    }
  `,
})
export class DialogComponent implements OnDestroy {
  @Input() open = false
  @Input() title = ''
  @Input() titleId = 'dialog-title'
  @Output() closed = new EventEmitter<void>()

  private previousOverflow = ''

  ngOnChanges(): void {
    if (this.open) {
      this.previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = this.previousOverflow
    }
  }

  ngOnDestroy(): void {
    document.body.style.overflow = this.previousOverflow
  }

  @HostListener('document:keydown.escape')
  protected closeOnEscape(): void {
    if (this.open) this.close()
  }

  protected close(): void {
    this.closed.emit()
  }
}
