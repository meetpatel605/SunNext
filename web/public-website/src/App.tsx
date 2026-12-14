import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import {
  Button,
  Dialog,
  Footer,
  Header,
  Input,
  Table,
  apiRequest,
} from '@sunnext/shared-ui'
import './App.css'

type Page = {
  slug: string
  title: string
  eyebrow: string
  intro: string
  features?: string[]
  benefits?: Array<[string, string]>
  offer?: { title: string; text: string }
}

type FormState = {
  name: string
  email: string
  phone: string
  service: string
  message: string
}

const emptyForm: FormState = {
  name: '',
  email: '',
  phone: '',
  service: '',
  message: '',
}

function getRoute() {
  const route = window.location.hash.replace(/^#\/?/, '')
  return route || 'home'
}

function App() {
  const [route, setRoute] = useState(getRoute)
  const [page, setPage] = useState<Page | null>(null)
  const [services, setServices] = useState<Page[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [formError, setFormError] = useState('')
  const [offerOpen, setOfferOpen] = useState(false)
  const [installBanner, setInstallBanner] = useState(false)

  useEffect(() => {
    const handleRoute = () => {
      setRoute(getRoute())
      setLoading(true)
      setError('')
    }
    window.addEventListener('hashchange', handleRoute)
    return () => window.removeEventListener('hashchange', handleRoute)
  }, [])

  useEffect(() => {
    let active = true

    Promise.all([
      apiRequest<Page>(`/api/public/pages?slug=${route === 'home' ? 'home' : route}`),
      apiRequest<Page[]>('/api/public/pages?slug=services'),
    ])
      .then(([currentPage, servicePages]) => {
        if (!active) return
        setPage(currentPage)
        setServices(servicePages)
      })
      .catch((requestError: Error) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [route])

  useEffect(() => {
    if (!page) return

    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [page, route])

  useEffect(() => {
    if (!page?.offer) return
    const timer = window.setTimeout(() => setOfferOpen(true), 30_000)
    return () => window.clearTimeout(timer)
  }, [page])

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300 && !localStorage.getItem('sunnext-install-dismissed')) {
        setInstallBanner(true)
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigation = useMemo(
    () => (
      <nav aria-label="Main navigation">
        <a href="#home">Home</a>
        {services.map((service) => (
          <a key={service.slug} href={`#${service.slug}`}>{service.title}</a>
        ))}
      </nav>
    ),
    [services],
  )

  const updateForm = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormStatus('loading')
    setFormError('')
    try {
      await apiRequest<{ message: string }>('/api/public/enquiries', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      setFormStatus('success')
      setForm(emptyForm)
    } catch (requestError) {
      setFormStatus('error')
      setFormError(requestError instanceof Error ? requestError.message : 'Unable to send enquiry.')
    }
  }

  const dismissInstall = () => {
    localStorage.setItem('sunnext-install-dismissed', 'true')
    setInstallBanner(false)
  }

  return (
    <div className="app-shell">
      <Header navigation={navigation} />
      <main>
        {loading && <p className="state-message" role="status">Loading SunNext…</p>}
        {!loading && error && (
          <section className="state-message error" role="alert">
            <h1>We could not load this page</h1>
            <p>{error}</p>
            <Button onClick={() => window.location.reload()}>Try again</Button>
          </section>
        )}
        {!loading && !error && page && (
          <>
            <section className="hero-section" data-reveal>
              <div className="hero-copy">
                <div className="hero-kicker"><span /> Designed around your life</div>
                <p className="eyebrow">{page.eyebrow}</p>
                <h1>{page.title}</h1>
                <p className="hero-intro">{page.intro}</p>
                <div className="hero-actions">
                  <Button onClick={() => document.querySelector('#enquiry')?.scrollIntoView({ behavior: 'smooth' })}>
                    Get a free assessment <span aria-hidden="true">→</span>
                  </Button>
                  <a className="text-link" href="#services">Explore solutions <span aria-hidden="true">↘</span></a>
                </div>
                <div className="hero-proof" aria-label="SunNext benefits">
                  <span><strong>01</strong> Tailored system design</span>
                  <span><strong>02</strong> End-to-end support</span>
                </div>
              </div>
              <div className="hero-visual" aria-label="Clean energy illustration">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="energy-core">
                  <span className="energy-sun">☀</span>
                  <span className="energy-label">Clean energy<br /><strong>in motion</strong></span>
                </div>
                <span className="orbit-dot dot-one" />
                <span className="orbit-dot dot-two" />
                <div className="visual-chip chip-one"><span>+</span> Smart control</div>
                <div className="visual-chip chip-two"><span>↗</span> Lower energy cost</div>
              </div>
            </section>

            {page.benefits && (
              <section className="section" data-reveal>
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Why SunNext</p>
                    <h2>One plan. More control over your energy.</h2>
                  </div>
                  <p>From first conversation to final handover, every detail is designed around the way you live and use energy.</p>
                </div>
                <div className="card-grid">
                  {page.benefits.map(([title, text], index) => (
                    <article className="card" key={title} data-reveal style={{ '--delay': `${index * 90}ms` } as CSSProperties}>
                      <div className="card-number">0{index + 1}</div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                      <span className="card-arrow" aria-hidden="true">↗</span>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {page.features && (
              <section className="section feature-section" data-reveal>
                <p className="eyebrow">Included</p>
                <h2>Built around your goals</h2>
                <div className="feature-list">
                  {page.features.map((feature, index) => (
                    <p key={feature} data-reveal style={{ '--delay': `${index * 90}ms` } as CSSProperties}>
                      <span>0{index + 1}</span>{feature}
                    </p>
                  ))}
                </div>
              </section>
            )}

            {route === 'home' && (
              <section className="section" id="services" data-reveal>
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Our services</p>
                    <h2>Choose the energy upgrade that fits your life</h2>
                  </div>
                  <p>Simple, connected solutions that grow with your home or business.</p>
                </div>
                <Table
                  caption="SunNext service overview"
                  columns={['Service', 'Best for', 'Next step']}
                  rows={services.map((service) => [
                    service.title,
                    service.eyebrow,
                    <a key={service.slug} href={`#${service.slug}`}>Explore</a>,
                  ])}
                />
              </section>
            )}

            <section className="section enquiry-section" id="enquiry" data-reveal>
              <div>
                <p className="eyebrow">Talk to an adviser</p>
                <h2>Plan your next energy upgrade</h2>
                <p>Tell us what you need. Required fields are marked with *.</p>
                <div className="enquiry-note"><span>✦</span> No pressure. Just clear advice.</div>
              </div>
              <form onSubmit={submitEnquiry}>
                <Input
                  label="Name *"
                  name="name"
                  value={form.name}
                  onChange={(event) => updateForm('name', event.target.value)}
                  required
                  autoComplete="name"
                />
                <Input
                  label="Email *"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateForm('email', event.target.value)}
                  required
                  autoComplete="email"
                />
                <Input
                  label="Phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => updateForm('phone', event.target.value)}
                  autoComplete="tel"
                />
                <label className="field">
                  <span>Service *</span>
                  <select
                    name="service"
                    value={form.service}
                    onChange={(event) => updateForm('service', event.target.value)}
                    required
                  >
                    <option value="">Choose a service</option>
                    {services.map((service) => (
                      <option key={service.slug} value={service.title}>{service.title}</option>
                    ))}
                  </select>
                </label>
                <label className="field field-wide">
                  <span>Message</span>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={(event) => updateForm('message', event.target.value)}
                    rows={4}
                  />
                </label>
                <div className="form-actions field-wide">
                  <Button type="submit" disabled={formStatus === 'loading'}>
                    {formStatus === 'loading' ? 'Sending…' : 'Send enquiry'}
                  </Button>
                  {formStatus === 'success' && <p className="success" role="status">Thanks! A SunNext adviser will contact you shortly.</p>}
                  {formStatus === 'error' && <p className="error" role="alert">{formError}</p>}
                </div>
              </form>
            </section>
          </>
        )}
      </main>
      <Footer />

      {page?.offer && (
        <Dialog open={offerOpen} title={page.offer.title} onClose={() => setOfferOpen(false)}>
          <p>{page.offer.text}</p>
          <Button onClick={() => {
            setOfferOpen(false)
            document.querySelector('#enquiry')?.scrollIntoView({ behavior: 'smooth' })
          }}>
            Claim offer
          </Button>
        </Dialog>
      )}

      {installBanner && (
        <aside className="install-banner" role="complementary">
          <p><strong>SunNext on your phone</strong><br />Add this site to your home screen for quick access.</p>
          <Button variant="secondary" onClick={dismissInstall}>Dismiss</Button>
        </aside>
      )}
    </div>
  )
}

export default App
