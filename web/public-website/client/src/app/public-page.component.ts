import { Component, DestroyRef, HostListener, inject, signal } from '@angular/core'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { forkJoin } from 'rxjs'
import {
  ApiService,
  ButtonComponent,
  DialogComponent,
  InputComponent,
  PublicPage,
  TableComponent,
} from '@sunnext/shared-ui'

@Component({
  selector: 'app-public-page',
  standalone: true,
  imports: [
    ButtonComponent,
    DialogComponent,
    InputComponent,
    ReactiveFormsModule,
    RouterLink,
    TableComponent,
  ],
  templateUrl: './public-page.component.html',
})
export class PublicPageComponent {
  private readonly route = inject(ActivatedRoute)
  private readonly api = inject(ApiService)
  private readonly formBuilder = inject(NonNullableFormBuilder)
  private readonly destroyRef = inject(DestroyRef)
  private offerTimer?: ReturnType<typeof setTimeout>
  private revealObserver?: IntersectionObserver

  protected readonly page = signal<PublicPage | null>(null)
  protected readonly services = signal<PublicPage[]>([])
  protected readonly loading = signal(true)
  protected readonly error = signal('')
  protected readonly formStatus = signal<'idle' | 'loading' | 'success' | 'error'>('idle')
  protected readonly formError = signal('')
  protected readonly offerOpen = signal(false)
  protected readonly installBanner = signal(false)
  protected readonly serviceColumns = ['Service', 'Best for', 'Next step']
  protected readonly enquiryForm = this.formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    service: ['', Validators.required],
    message: [''],
  })

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') ?? this.route.snapshot.data['slug'] ?? 'home'
      this.loadPage(slug)
    })
    this.destroyRef.onDestroy(() => {
      if (this.offerTimer) clearTimeout(this.offerTimer)
      this.revealObserver?.disconnect()
    })
  }

  protected serviceRows(): Array<Record<string, string>> {
    return this.services().map((service) => ({
      Service: service.title,
      'Best for': service.eyebrow,
      'Next step': 'Explore',
    }))
  }

  protected submitEnquiry(): void {
    if (this.enquiryForm.invalid) {
      this.enquiryForm.markAllAsTouched()
      return
    }

    this.formStatus.set('loading')
    this.formError.set('')
    this.api.submitEnquiry(this.enquiryForm.getRawValue()).subscribe({
      next: () => {
        this.formStatus.set('success')
        this.enquiryForm.reset()
      },
      error: (requestError: Error) => {
        this.formStatus.set('error')
        this.formError.set(requestError.message)
      },
    })
  }

  protected scrollToEnquiry(): void {
    document.querySelector('#enquiry')?.scrollIntoView({ behavior: 'smooth' })
  }

  protected closeOffer(): void {
    this.offerOpen.set(false)
  }

  protected claimOffer(): void {
    this.closeOffer()
    this.scrollToEnquiry()
  }

  protected dismissInstall(): void {
    localStorage.setItem('sunnext-install-dismissed', 'true')
    this.installBanner.set(false)
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    if (window.scrollY > 300 && !localStorage.getItem('sunnext-install-dismissed')) {
      this.installBanner.set(true)
    }
  }

  private loadPage(slug: string): void {
    this.loading.set(true)
    this.error.set('')
    this.page.set(null)
    this.offerOpen.set(false)
    if (this.offerTimer) clearTimeout(this.offerTimer)

    forkJoin({
      page: this.api.getPage(slug),
      services: this.api.getServices(),
    }).subscribe({
      next: ({ page, services }) => {
        this.page.set(page)
        this.services.set(services)
        this.loading.set(false)
        if (page.offer) {
          this.offerTimer = setTimeout(() => this.offerOpen.set(true), 30_000)
        }
        setTimeout(() => this.observeRevealElements(), 0)
      },
      error: (requestError: Error) => {
        this.error.set(requestError.message)
        this.loading.set(false)
      },
    })
  }

  private observeRevealElements(): void {
    this.revealObserver?.disconnect()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
        element.classList.add('is-visible')
      })
      return
    }

    this.revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
      this.revealObserver?.observe(element)
    })
  }
}
