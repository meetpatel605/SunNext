import { Component, inject, signal } from '@angular/core'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ApiService, ButtonComponent, PublicPage } from '@sunnext/shared-ui'

@Component({
  selector: 'app-eligibility',
  standalone: true,
  imports: [ButtonComponent, ReactiveFormsModule],
  templateUrl: './eligibility.component.html',
})
export class EligibilityComponent {
  private readonly api = inject(ApiService)
  private readonly formBuilder = inject(NonNullableFormBuilder)

  protected readonly page = signal<PublicPage | null>(null)
  protected readonly loading = signal(true)
  protected readonly loadError = signal('')
  protected readonly status = signal<'idle' | 'loading' | 'success' | 'error'>('idle')
  protected readonly submitError = signal('')
  protected readonly form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    postcode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(10)]],
    region: ['', Validators.required],
    propertyType: ['', Validators.required],
    ownership: ['', Validators.required],
    upgrade: ['', Validators.required],
    existingSolar: ['', Validators.required],
  })

  constructor() {
    this.api.getPage('check-eligibility').subscribe({
      next: (page) => {
        this.page.set(page)
        this.loading.set(false)
      },
      error: (error: Error) => {
        this.loadError.set(error.message)
        this.loading.set(false)
      },
    })
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }

    const answers = this.form.getRawValue()
    this.status.set('loading')
    this.submitError.set('')
    this.api.submitEnquiry({
      name: answers.name,
      email: answers.email,
      phone: answers.phone,
      service: 'Rebate & Eligibility',
      message: [
        'Eligibility review requested.',
        `Postcode: ${answers.postcode}`,
        `State or territory: ${answers.region}`,
        `Property type: ${answers.propertyType}`,
        `Property ownership: ${answers.ownership}`,
        `Planned upgrade: ${answers.upgrade}`,
        `Existing solar: ${answers.existingSolar}`,
      ].join('\n'),
    }).subscribe({
      next: () => this.status.set('success'),
      error: (error: Error) => {
        this.status.set('error')
        this.submitError.set(error.message)
      },
    })
  }
}
