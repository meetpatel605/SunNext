import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom'
import {
  Button,
  Dialog,
  Footer,
  Header,
  Input,
  Table,
  getPage,
  getServices,
  submitEnquiry,
} from '@sunnext/shared-ui'

function EnquiryForm({ services }) {
  const [values, setValues] = useState({ name: '', email: '', phone: '', service: '', message: '' })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setStatus('loading')
    setError('')
    try {
      await submitEnquiry(values)
      setStatus('success')
      setValues({ name: '', email: '', phone: '', service: '', message: '' })
    } catch (requestError) {
      setStatus('error')
      setError(requestError.message)
    }
  }

  return (
    <section className="section enquiry-section" id="enquiry" data-reveal>
      <div>
        <p className="eyebrow">Talk to an adviser</p>
        <h2>Plan your next energy upgrade</h2>
        <p>Tell us what you need. Required fields are marked with *.</p>
        <div className="enquiry-note"><span>✦</span> No pressure. Just clear advice.</div>
      </div>
      <form onSubmit={submit}>
        <Input id="name" name="name" label="Name" required value={values.name} onChange={update} autoComplete="name" />
        <Input id="email" name="email" label="Email" required type="email" value={values.email} onChange={update} autoComplete="email" />
        <Input id="phone" name="phone" label="Phone" type="tel" value={values.phone} onChange={update} autoComplete="tel" />
        <label className="field" htmlFor="service">
          <span>Service *</span>
          <select id="service" name="service" required value={values.service} onChange={update}>
            <option value="">Choose a service</option>
            {services.map((service) => <option key={service.slug} value={service.title}>{service.title}</option>)}
          </select>
        </label>
        <label className="field field-wide" htmlFor="message">
          <span>Message</span>
          <textarea id="message" name="message" rows="4" value={values.message} onChange={update} />
        </label>
        <div className="form-actions field-wide">
          <Button type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Sending…' : 'Send enquiry'}
          </Button>
          {status === 'success' && <p className="success" role="status">Thanks! A SunNext adviser will contact you shortly.</p>}
          {status === 'error' && <p className="error" role="alert">{error}</p>}
        </div>
      </form>
    </section>
  )
}

function PublicPage({ fixedSlug }) {
  const { slug } = useParams()
  const routeSlug = fixedSlug || slug || 'home'
  const [page, setPage] = useState(null)
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [offerOpen, setOfferOpen] = useState(false)
  const [installBanner, setInstallBanner] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    Promise.all([getPage(routeSlug), getServices()])
      .then(([pageData, serviceData]) => {
        if (!active) return
        setPage(pageData)
        setServices(serviceData)
        setLoading(false)
      })
      .catch((requestError) => {
        if (!active) return
        setError(requestError.message)
        setLoading(false)
      })
    return () => { active = false }
  }, [routeSlug])

  useEffect(() => {
    if (!page?.offer) return undefined
    const timer = window.setTimeout(() => setOfferOpen(true), 30000)
    return () => window.clearTimeout(timer)
  }, [page])

  useEffect(() => {
    function onScroll() {
      if (window.scrollY > 300 && !localStorage.getItem('sunnext-install-dismissed')) setInstallBanner(true)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (loading) return undefined
    const elements = document.querySelectorAll('[data-reveal]')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible'))
    }, { threshold: 0.12 })
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [loading, page])

  if (loading) return <p className="state-message" role="status">Loading SunNext…</p>
  if (error) return <section className="state-message error" role="alert"><h1>We could not load this page</h1><p>{error}</p></section>

  const serviceRows = services.map((service) => ({
    slug: service.slug,
    Service: service.title,
    'Best for': service.eyebrow,
    'Next step': 'Explore',
  }))

  return (
    <>
      <section className="hero-section" data-reveal>
        <div className="hero-copy">
          <div className="hero-kicker"><span /> Designed around your life</div>
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p className="hero-intro">{page.intro}</p>
          <div className="hero-actions">
            <Button onClick={() => document.querySelector('#enquiry')?.scrollIntoView({ behavior: 'smooth' })}>Get a free assessment <span aria-hidden="true">→</span></Button>
            {page.slug === 'home' && <a className="text-link" href="#services">Explore solutions <span aria-hidden="true">↘</span></a>}
          </div>
        </div>
        <div className="hero-visual" aria-label="Clean energy illustration">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="energy-core"><span className="energy-sun">☀</span></div>
          <span className="orbit-dot dot-one" />
          <span className="orbit-dot dot-two" />
        </div>
      </section>

      {page.benefits && (
        <section className="section" data-reveal>
          <div className="section-heading"><div><p className="eyebrow">Why SunNext</p><h2>One plan. More control over your energy.</h2></div></div>
          <div className="card-grid">
            {page.benefits.map(([title, text], index) => (
              <article className="card" key={title} data-reveal style={{ '--delay': `${index * 90}ms` }}>
                <div className="card-number">0{index + 1}</div><h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {page.features && (
        <section className="section feature-section" data-reveal>
          <p className="eyebrow">Included</p><h2>Built around your goals</h2>
          <div className="feature-list">
            {page.features.map((feature, index) => <p key={feature}><span>0{index + 1}</span>{feature}</p>)}
          </div>
        </section>
      )}

      {page.slug === 'rebates' && (
        <section className="section rebate-cta" data-reveal>
          <div><p className="eyebrow">Not sure where to start?</p><h2>Get a first look at your options</h2><p>Rebate availability and eligibility can change. Share your details and our team can review current options for your area.</p></div>
          <Link className="button button-primary" to="/check-eligibility">Check eligibility <span aria-hidden="true">→</span></Link>
          <p className="rebate-disclaimer">Information on this page is general only and is not a rebate approval or guarantee.</p>
        </section>
      )}

      {page.slug === 'home' && (
        <section className="section" id="services" data-reveal>
          <div className="section-heading"><div><p className="eyebrow">Our services</p><h2>Choose the energy upgrade that fits your life</h2></div></div>
          <Table caption="SunNext service overview" columns={['Service', 'Best for', 'Next step']} rows={serviceRows} />
        </section>
      )}

      {page.slug !== 'check-eligibility' && <EnquiryForm services={services} />}

      {page.offer && (
        <Dialog open={offerOpen} title={page.offer.title} onClose={() => setOfferOpen(false)}>
          <p>{page.offer.text}</p>
          <Button onClick={() => { setOfferOpen(false); document.querySelector('#enquiry')?.scrollIntoView({ behavior: 'smooth' }) }}>Claim offer</Button>
        </Dialog>
      )}

      {installBanner && (
        <aside className="install-banner" role="complementary">
          <p><strong>SunNext on your phone</strong><br />Add this site to your home screen for quick access.</p>
          <Button variant="secondary" onClick={() => { localStorage.setItem('sunnext-install-dismissed', 'true'); setInstallBanner(false) }}>Dismiss</Button>
        </aside>
      )}
    </>
  )
}

function EligibilityPage() {
  const [page, setPage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('idle')
  const [values, setValues] = useState({
    name: '', email: '', phone: '', postcode: '', region: '', propertyType: '', ownership: '', upgrade: '', existingSolar: '',
  })

  useEffect(() => {
    getPage('check-eligibility').then(setPage).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false))
  }, [])

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setStatus('loading')
    setError('')
    try {
      await submitEnquiry({
        name: values.name,
        email: values.email,
        phone: values.phone,
        service: 'Rebate & Eligibility',
        message: [
          'Eligibility review requested.',
          `Postcode: ${values.postcode}`,
          `State or territory: ${values.region}`,
          `Property type: ${values.propertyType}`,
          `Property ownership: ${values.ownership}`,
          `Planned upgrade: ${values.upgrade}`,
          `Existing solar: ${values.existingSolar}`,
        ].join('\n'),
      })
      setStatus('success')
    } catch (requestError) {
      setStatus('error')
      setError(requestError.message)
    }
  }

  if (loading) return <p className="state-message" role="status">Loading eligibility information…</p>
  if (error && status !== 'error') return <section className="state-message error" role="alert"><h1>We could not load eligibility information</h1><p>{error}</p></section>

  return (
    <section className="section eligibility-page">
      <div className="section-heading"><div><p className="eyebrow">{page?.eyebrow}</p><h1 className="eligibility-title">{page?.title}</h1></div><p>{page?.intro}</p></div>
      <div className="eligibility-layout">
        <aside className="eligibility-guidance">
          <p className="eyebrow">What to expect</p><h2>A helpful review, not a guess.</h2>
          <p>Rebates differ by location and can change. We’ll identify what should be checked and confirm current requirements with you.</p>
          <ul>{(page?.features || []).map((feature) => <li key={feature}>{feature}</li>)}</ul>
          <p className="rebate-disclaimer">This form does not provide an official eligibility decision or guarantee a rebate.</p>
        </aside>
        <form className="eligibility-form" onSubmit={submit}>
          <h2>Tell us about your property</h2><p>Required fields are marked with *.</p>
          <Input id="eligibility-name" name="name" label="Name" required value={values.name} onChange={update} />
          <Input id="eligibility-email" name="email" label="Email" required type="email" value={values.email} onChange={update} />
          <Input id="eligibility-phone" name="phone" label="Phone" type="tel" value={values.phone} onChange={update} />
          <Input id="eligibility-postcode" name="postcode" label="Postcode" required value={values.postcode} onChange={update} />
          <Input id="eligibility-region" name="region" label="State or territory" required value={values.region} onChange={update} />
          <label className="field" htmlFor="eligibility-property"><span>Property type *</span><select id="eligibility-property" name="propertyType" required value={values.propertyType} onChange={update}><option value="">Choose one</option><option>House</option><option>Unit or apartment</option><option>Business premises</option><option>Other</option></select></label>
          <label className="field" htmlFor="eligibility-ownership"><span>Are you the property owner? *</span><select id="eligibility-ownership" name="ownership" required value={values.ownership} onChange={update}><option value="">Choose one</option><option>Owner</option><option>Tenant</option><option>Representing owner</option></select></label>
          <label className="field" htmlFor="eligibility-upgrade"><span>Which upgrade are you considering? *</span><select id="eligibility-upgrade" name="upgrade" required value={values.upgrade} onChange={update}><option value="">Choose an upgrade</option><option>Solar Panels</option><option>Solar Batteries</option><option>Smart Air-Conditioning</option><option>Hot Water</option><option>LED</option><option>More than one upgrade</option></select></label>
          <label className="field field-wide" htmlFor="eligibility-existing-solar"><span>Does the property already have solar? *</span><select id="eligibility-existing-solar" name="existingSolar" required value={values.existingSolar} onChange={update}><option value="">Choose one</option><option>Yes</option><option>No</option><option>Not sure</option></select></label>
          <div className="form-actions field-wide">
            <Button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending request…' : 'Request eligibility review'}</Button>
            {status === 'success' && <p className="eligibility-success" role="status">Your request has been received. A SunNext adviser will review the details and contact you.</p>}
            {status === 'error' && <p className="error" role="alert">{error}</p>}
          </div>
        </form>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <div className="app-shell">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<PublicPage />} />
          <Route path="/rebates" element={<PublicPage fixedSlug="rebates" />} />
          <Route path="/rebate-eligibility" element={<Navigate to="/rebates" replace />} />
          <Route path="/check-eligibility" element={<EligibilityPage />} />
          <Route path="/:slug" element={<PublicPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
import React from 'react'
