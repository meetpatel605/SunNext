import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import Inquiry from './models/Inquiry.js'
import { errorHandler, notFoundApi } from './middleware/errorHandler.js'

const app = express()
const root = path.dirname(fileURLToPath(import.meta.url))
const dist = path.resolve(root, '..', 'client', 'dist')
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sunnext'

app.use(express.json({ limit: '32kb' }))

const smtpTransport = process.env.EMAIL_TRANSPORT?.toLowerCase() === 'json'
  ? { jsonTransport: true }
  : {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (process.env.SMTP_SECURE || 'true').toLowerCase() !== 'false',
      auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      } : undefined,
    }
const transporter = nodemailer.createTransport(smtpTransport)
const senderEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER
const enquiryRecipient = process.env.ENQUIRY_TO_EMAIL
const emailConfigured = Boolean(senderEmail && enquiryRecipient)

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;')
}

const home = {
  slug: 'home',
  title: 'Energy that works for your home',
  eyebrow: 'Cleaner. Smarter. More affordable.',
  intro: 'SunNext brings solar, battery storage, smart cooling and efficient hot water together in one practical plan.',
  offer: { title: 'Free energy assessment', text: 'Book a no-obligation assessment and receive a tailored savings estimate.' },
  benefits: [
    ['Lower bills', 'Use more of your own clean energy and spend less on grid power.'],
    ['Expert installation', 'A clear plan, trained installers and support after handover.'],
    ['Future ready', 'Add batteries, smart controls and EV charging as your needs grow.'],
  ],
}

const services = {
  'solar-panels': { slug: 'solar-panels', title: 'Solar Panels', eyebrow: 'Generate your own clean power', intro: 'High-efficiency rooftop systems designed around your roof, usage and long-term savings.', features: ['Custom system design', 'Performance monitoring', 'Installation warranty'] },
  'solar-batteries': { slug: 'solar-batteries', title: 'Solar Batteries', eyebrow: 'Store energy for when it matters', intro: 'Keep surplus solar for evenings, outages and peak-rate periods with smart battery storage.', features: ['Automatic energy shifting', 'Backup-ready options', 'App-based monitoring'] },
  'smart-air-conditioning': { slug: 'smart-air-conditioning', title: 'Smart Air-Conditioning', eyebrow: 'Comfort without wasted energy', intro: 'Efficient climate control that adapts to occupancy, weather and your preferred temperature.', features: ['Zone-based comfort', 'Scheduling and automation', 'Remote control'] },
  'hot-water': { slug: 'hot-water', title: 'Hot Water', eyebrow: 'Heat water with clean energy', intro: 'Solar-ready and heat-pump systems that reduce the energy required for everyday hot water.', features: ['High-efficiency heat pumps', 'Solar integration', 'Smart timer controls'] },
  led: { slug: 'led', title: 'LED', eyebrow: 'Brighten spaces with less power', intro: 'Long-life LED upgrades for homes and businesses, with clear before-and-after energy estimates.', features: ['Low-energy lighting', 'Long service life', 'Indoor and outdoor options'] },
}

const rebates = {
  slug: 'rebates',
  title: 'Make your energy upgrade go further',
  eyebrow: 'Rebates & eligibility',
  intro: 'Some homes and businesses may qualify for incentives on eligible energy upgrades. Availability depends on location, property and current program rules.',
  benefits: [
    ['Start with your location', 'Programs and approved products can vary by state, territory and postcode.'],
    ['Choose an eligible upgrade', 'Solar, batteries, efficient hot water and other upgrades may have different criteria.'],
    ['Check before you commit', 'Confirm current rules, approved products and installer requirements.'],
  ],
  features: ['Solar panels and battery storage', 'Efficient heating, cooling and hot water', 'LED lighting upgrades'],
}

const eligibility = {
  slug: 'check-eligibility',
  title: 'Check your rebate eligibility',
  eyebrow: 'A clear first step',
  intro: 'Share details about your location, property and planned upgrade for a SunNext adviser to review.',
  features: ['Tell us where the property is located', 'Select property and upgrade details', 'Request a review from a SunNext adviser'],
}

app.get('/api/health', (_request, response) => {
  if (process.env.NODE_ENV === 'test') return response.json({ status: 'ok', database: 'test' })
  if (mongoose.connection.readyState !== 1) return response.status(503).json({ status: 'error', database: 'disconnected' })
  return response.json({ status: 'ok', database: 'connected' })
})

app.get('/api/public/pages', (request, response) => {
  const slug = typeof request.query.slug === 'string' ? request.query.slug : ''
  if (!slug) return response.json({ home, services: Object.values(services), rebates, checkEligibility: eligibility })
  if (slug === 'home') return response.json(home)
  if (slug === 'services') return response.json(Object.values(services))
  if (services[slug]) return response.json(services[slug])
  if (slug === 'rebates') return response.json(rebates)
  if (slug === 'check-eligibility') return response.json(eligibility)
  return response.status(404).json({ error: 'Page not found.' })
})

async function sendEnquiryEmails(inquiry) {
  await transporter.sendMail({
    from: { name: process.env.SMTP_FROM_NAME || 'SunNext', address: senderEmail },
    to: enquiryRecipient,
    replyTo: { name: inquiry.name, address: inquiry.email },
    subject: 'New SunNext enquiry',
    text: `Name: ${inquiry.name}\nEmail: ${inquiry.email}\nPhone: ${inquiry.phone || 'Not provided'}\nService: ${inquiry.service}\nMessage: ${inquiry.message || 'No message provided'}`,
    html: `<h2>New SunNext enquiry</h2><p><strong>Name:</strong> ${escapeHtml(inquiry.name)}</p><p><strong>Email:</strong> ${escapeHtml(inquiry.email)}</p><p><strong>Phone:</strong> ${escapeHtml(inquiry.phone || 'Not provided')}</p><p><strong>Service:</strong> ${escapeHtml(inquiry.service)}</p><p><strong>Message:</strong> ${escapeHtml(inquiry.message || 'No message provided')}</p>`,
  })
  try {
    await transporter.sendMail({
      from: { name: process.env.SMTP_FROM_NAME || 'SunNext', address: senderEmail },
      to: inquiry.email,
      subject: 'We received your SunNext enquiry',
      text: `Hi ${inquiry.name},\n\nThanks for contacting SunNext. We received your enquiry and an adviser will contact you shortly.\n\nSunNext`,
    })
  } catch (error) {
    console.error('Acknowledgement email failed:', error)
  }
}

app.post('/api/public/enquiries', async (request, response) => {
  const { name, email, phone = '', service, message = '' } = request.body || {}
  if (typeof name !== 'string' || name.trim().length < 2) return response.status(400).json({ error: 'Please enter your name.' })
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return response.status(400).json({ error: 'Please enter a valid email address.' })
  if (typeof service !== 'string' || !service.trim()) return response.status(400).json({ error: 'Please choose a service.' })
  if (typeof phone !== 'string' || typeof message !== 'string') return response.status(400).json({ error: 'Phone and message must be text.' })
  if (name.length > 120 || email.length > 254 || service.length > 120 || phone.length > 32 || message.length > 5000) return response.status(400).json({ error: 'One or more enquiry fields exceed the allowed length.' })
  if (process.env.EMAIL_TRANSPORT !== 'json' && !emailConfigured) return response.status(503).json({ error: 'Email service is not configured. Please contact SunNext directly.' })

  const enquiry = { name: name.trim(), email: email.trim(), phone: phone.trim(), service: service.trim(), message: message.trim() }
  let savedInquiry
  if (process.env.NODE_ENV !== 'test') {
    if (mongoose.connection.readyState !== 1) return response.status(503).json({ error: 'Enquiry storage is temporarily unavailable. Please try again shortly.' })
    try { savedInquiry = await Inquiry.create(enquiry) } catch (error) {
      console.error('Unable to save enquiry:', error)
      return response.status(503).json({ error: 'We could not save your enquiry. Please try again shortly.' })
    }
  }

  try {
    await sendEnquiryEmails(enquiry)
    return response.status(201).json({ success: true, message: 'Thanks! A SunNext adviser will contact you shortly.' })
  } catch (error) {
    console.error('Unable to send enquiry email:', error)
    return response.status(502).json({ error: savedInquiry ? `Your enquiry was saved (reference ${savedInquiry.id}), but the email notification could not be sent.` : 'We could not send your enquiry. Please try again shortly.' })
  }
})

app.use('/api', notFoundApi)

if (existsSync(dist)) {
  app.use(express.static(dist))
  app.use((_request, response) => response.sendFile(path.join(dist, 'index.html')))
}

app.use(errorHandler)

const port = Number(process.env.PORT) || 3000
app.listen(port, () => console.log(`SunNext API running at http://localhost:${port}`))

if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('MongoDB connected'))
    .catch((error) => console.error('MongoDB connection failed:', error.message))
}
