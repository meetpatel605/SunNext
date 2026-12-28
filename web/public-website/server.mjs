import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const app = express()
const root = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(root, 'client', 'dist', 'browser')
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sunnext'

app.use(express.json({ limit: '32kb' }))

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 32, default: '' },
    service: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, trim: true, maxlength: 5000, default: '' },
    status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
  },
  { timestamps: true },
)
const Inquiry = mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema)

const smtpHost = process.env.SMTP_HOST ?? 'smtp.gmail.com'
const smtpPort = Number(process.env.SMTP_PORT) || 465
const smtpSecure = (process.env.SMTP_SECURE ?? 'true').toLowerCase() !== 'false'
const smtpUser = process.env.SMTP_USER?.trim()
const smtpPass = process.env.SMTP_PASS?.trim()
const senderEmail = process.env.SMTP_FROM_EMAIL?.trim() || smtpUser
const senderName = process.env.SMTP_FROM_NAME?.trim() || 'SunNext'
const enquiryRecipient = process.env.ENQUIRY_TO_EMAIL?.trim()
const emailTransport = process.env.EMAIL_TRANSPORT?.trim().toLowerCase() || 'smtp'

const emailConfigured = Boolean(smtpUser && smtpPass && senderEmail && enquiryRecipient)

const transporter = nodemailer.createTransport(
  emailTransport === 'json'
    ? { jsonTransport: true }
    : {
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      },
)

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function buildInquiryEmail({ name, email, phone, service, message }) {
  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safePhone = escapeHtml(phone || 'Not provided')
  const safeService = escapeHtml(service)
  const safeMessage = escapeHtml(message || 'No message provided')

  return {
    subject: 'New SunNext enquiry',
    text: [
      'A new SunNext enquiry was submitted.',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || 'Not provided'}`,
      `Service: ${service}`,
      `Message: ${message || 'No message provided'}`,
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:620px;color:#12362b">
        <h2 style="margin-bottom:20px">New SunNext enquiry</h2>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:10px;border-bottom:1px solid #dbe5df"><strong>Name</strong></td><td style="padding:10px;border-bottom:1px solid #dbe5df">${safeName}</td></tr>
          <tr><td style="padding:10px;border-bottom:1px solid #dbe5df"><strong>Email</strong></td><td style="padding:10px;border-bottom:1px solid #dbe5df">${safeEmail}</td></tr>
          <tr><td style="padding:10px;border-bottom:1px solid #dbe5df"><strong>Phone</strong></td><td style="padding:10px;border-bottom:1px solid #dbe5df">${safePhone}</td></tr>
          <tr><td style="padding:10px;border-bottom:1px solid #dbe5df"><strong>Service</strong></td><td style="padding:10px;border-bottom:1px solid #dbe5df">${safeService}</td></tr>
          <tr><td style="padding:10px;border-bottom:1px solid #dbe5df"><strong>Message</strong></td><td style="padding:10px;border-bottom:1px solid #dbe5df">${safeMessage}</td></tr>
        </table>
      </div>
    `,
  }
}

async function sendInquiryEmails(inquiry) {
  const email = buildInquiryEmail(inquiry)
  await transporter.sendMail({
    from: { name: senderName, address: senderEmail },
    to: enquiryRecipient,
    replyTo: { name: inquiry.name.replace(/[\r\n]/g, ' '), address: inquiry.email },
    subject: email.subject,
    text: email.text,
    html: email.html,
  })

  try {
    await transporter.sendMail({
      from: { name: senderName, address: senderEmail },
      to: inquiry.email,
      subject: 'We received your SunNext enquiry',
      text: `Hi ${inquiry.name},\n\nThanks for contacting SunNext. We received your enquiry and an adviser will contact you shortly.\n\nSunNext`,
      html: `<p>Hi ${escapeHtml(inquiry.name)},</p><p>Thanks for contacting SunNext. We received your enquiry and an adviser will contact you shortly.</p><p><strong>SunNext</strong></p>`,
    })
  } catch (error) {
    console.error('Inquiry notification sent, but acknowledgement email failed:', error)
  }
}

const homeCollection = {
  slug: 'home',
  title: 'Energy that works for your home',
  eyebrow: 'Cleaner. Smarter. More affordable.',
  intro:
    'SunNext brings solar, battery storage, smart cooling and efficient hot water together in one practical plan.',
  offer: {
    title: 'Free energy assessment',
    text: 'Book a no-obligation assessment and receive a tailored savings estimate.',
  },
  benefits: [
    ['Lower bills', 'Use more of your own clean energy and spend less on grid power.'],
    ['Expert installation', 'A clear plan, trained installers and support after handover.'],
    ['Future ready', 'Add batteries, smart controls and EV charging as your needs grow.'],
  ],
}

const servicesCollection = {
  'solar-panels': {
    slug: 'solar-panels',
    title: 'Solar Panels',
    eyebrow: 'Generate your own clean power',
    intro: 'High-efficiency rooftop systems designed around your roof, usage and long-term savings.',
    features: ['Custom system design', 'Performance monitoring', 'Installation warranty'],
  },
  'solar-batteries': {
    slug: 'solar-batteries',
    title: 'Solar Batteries',
    eyebrow: 'Store energy for when it matters',
    intro: 'Keep surplus solar for evenings, outages and peak-rate periods with smart battery storage.',
    features: ['Automatic energy shifting', 'Backup-ready options', 'App-based monitoring'],
  },
  'smart-air-conditioning': {
    slug: 'smart-air-conditioning',
    title: 'Smart Air-Conditioning',
    eyebrow: 'Comfort without wasted energy',
    intro: 'Efficient climate control that adapts to occupancy, weather and your preferred temperature.',
    features: ['Zone-based comfort', 'Scheduling and automation', 'Remote control'],
  },
  'hot-water': {
    slug: 'hot-water',
    title: 'Hot Water',
    eyebrow: 'Heat water with clean energy',
    intro: 'Solar-ready and heat-pump systems that reduce the energy required for everyday hot water.',
    features: ['High-efficiency heat pumps', 'Solar integration', 'Smart timer controls'],
  },
  led: {
    slug: 'led',
    title: 'LED',
    eyebrow: 'Brighten spaces with less power',
    intro: 'Long-life LED upgrades for homes and businesses, with clear before-and-after energy estimates.',
    features: ['Low-energy lighting', 'Long service life', 'Indoor and outdoor options'],
  },
}

const rebatesPage = {
  slug: 'rebates',
  title: 'Make your energy upgrade go further',
  eyebrow: 'Rebates & eligibility',
  intro:
    'Some homes and businesses may qualify for incentives on eligible energy upgrades. What is available depends on your location, property and the current program rules.',
  benefits: [
    ['Start with your location', 'Programs and approved products can vary by state, territory and postcode.'],
    ['Choose an eligible upgrade', 'Solar, batteries, efficient hot water and other upgrades may have different criteria.'],
    ['Check before you commit', 'Confirm current rules, approved products and installer requirements before making a purchase.'],
  ],
  features: [
    'Solar panels and battery storage',
    'Efficient heating, cooling and hot water',
    'LED lighting upgrades',
  ],
}

const checkEligibilityPage = {
  slug: 'check-eligibility',
  title: 'Check your rebate eligibility',
  eyebrow: 'A clear first step',
  intro:
    'Share a few details about your location, property and planned upgrade. A SunNext adviser can review your answers against programs currently available in your area.',
  features: [
    'Tell us where the property is located',
    'Select your property and upgrade details',
    'Request a review from a SunNext adviser',
  ],
}

app.get('/api/health', (_request, response) => {
  if (process.env.NODE_ENV === 'test') {
    return response.json({ status: 'ok', database: 'test' })
  }
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ status: 'error', database: 'disconnected' })
  }
  return response.json({ status: 'ok', database: 'connected' })
})

app.get('/api/public/pages', (request, response) => {
  const slug = typeof request.query.slug === 'string' ? request.query.slug : ''
  if (slug === 'home') return response.json(homeCollection)
  if (slug === 'services') return response.json(Object.values(servicesCollection))
  if (servicesCollection[slug]) return response.json(servicesCollection[slug])
  if (slug === rebatesPage.slug) return response.json(rebatesPage)
  if (slug === checkEligibilityPage.slug) return response.json(checkEligibilityPage)
  if (!slug) {
    return response.json({
      home: homeCollection,
      services: Object.values(servicesCollection),
      rebates: rebatesPage,
      checkEligibility: checkEligibilityPage,
    })
  }
  return response.status(404).json({ error: 'Page not found.' })
})

app.post('/api/public/enquiries', async (request, response) => {
  const { name, email, phone, service, message } = request.body ?? {}
  if (typeof name !== 'string' || name.trim().length < 2) {
    return response.status(400).json({ error: 'Please enter your name.' })
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ error: 'Please enter a valid email address.' })
  }
  if (phone !== undefined && phone !== null && typeof phone !== 'string') {
    return response.status(400).json({ error: 'Phone number must be text.' })
  }
  if (typeof phone === 'string' && phone.trim() && phone.trim().length < 7) {
    return response.status(400).json({ error: 'Please enter a valid phone number.' })
  }
  if (typeof service !== 'string' || !service.trim()) {
    return response.status(400).json({ error: 'Please choose a service.' })
  }
  if (message !== undefined && message !== null && typeof message !== 'string') {
    return response.status(400).json({ error: 'Message must be text.' })
  }
  if (name.length > 120 || email.length > 254 || service.length > 120) {
    return response.status(400).json({ error: 'One or more enquiry fields exceed the allowed length.' })
  }
  if (typeof phone === 'string' && phone.length > 32) {
    return response.status(400).json({ error: 'Phone number is too long.' })
  }
  if (typeof message === 'string' && message.length > 5000) {
    return response.status(400).json({ error: 'Message is too long.' })
  }

  if (!emailConfigured && emailTransport !== 'json') {
    return response.status(503).json({
      error: 'Email service is not configured. Please contact SunNext directly.',
    })
  }

  const enquiry = {
      name: name.trim(),
      email: email.trim(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      service: service.trim(),
      message: typeof message === 'string' ? message.trim() : '',
  }
  let savedInquiry
  if (process.env.NODE_ENV !== 'test') {
    if (mongoose.connection.readyState !== 1) {
      return response.status(503).json({
        error: 'Enquiry storage is temporarily unavailable. Please try again shortly.',
      })
    }
    try {
      savedInquiry = await Inquiry.create(enquiry)
    } catch (error) {
      console.error('Unable to save enquiry:', error)
      return response.status(503).json({
        error: 'We could not save your enquiry. Please try again shortly.',
      })
    }
  }

  try {
    await sendInquiryEmails(enquiry)
    return response.status(201).json({
      success: true,
      message: 'Thanks! A SunNext adviser will contact you shortly.',
    })
  } catch (error) {
    console.error('Unable to send enquiry email:', error)
    return response.status(502).json({
      error: savedInquiry
        ? `Your enquiry was saved (reference ${savedInquiry.id}), but the email notification could not be sent.`
        : 'We could not send your enquiry. Please try again shortly.',
    })
  }
})

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API endpoint not found.' })
})

if (existsSync(dist)) {
  app.use(express.static(dist))
  app.use((_request, response) => response.sendFile(path.join(dist, 'index.html')))
}

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' })
  }
  if (error.status === 413 || error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body is too large.' })
  }
  console.error(error)
  return response.status(500).json({ error: 'Unable to process the request.' })
})

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
  console.log(`SunNext API running at http://localhost:${port}`)
})

if (process.env.NODE_ENV !== 'test') {
  mongoose
    .connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('MongoDB connected'))
    .catch((error) => console.error('MongoDB connection failed:', error.message))
}
