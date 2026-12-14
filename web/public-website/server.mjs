import express from 'express'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const app = express()
const root = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(root, 'dist')

app.use(express.json())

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

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get('/api/public/pages', (request, response) => {
  const slug = typeof request.query.slug === 'string' ? request.query.slug : ''
  if (slug === 'home') return response.json(homeCollection)
  if (slug === 'services') return response.json(Object.values(servicesCollection))
  if (servicesCollection[slug]) return response.json(servicesCollection[slug])
  if (!slug) {
    return response.json({
      home: homeCollection,
      services: Object.values(servicesCollection),
    })
  }
  return response.status(404).json({ error: 'Page not found.' })
})

app.post('/api/public/enquiries', (request, response) => {
  const { name, email, phone, service, message } = request.body ?? {}
  if (typeof name !== 'string' || name.trim().length < 2) {
    return response.status(400).json({ error: 'Please enter your name.' })
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ error: 'Please enter a valid email address.' })
  }
  if (phone && (typeof phone !== 'string' || phone.trim().length < 7)) {
    return response.status(400).json({ error: 'Please enter a valid phone number.' })
  }
  if (typeof service !== 'string' || !service.trim()) {
    return response.status(400).json({ error: 'Please choose a service.' })
  }
  if (message && typeof message !== 'string') {
    return response.status(400).json({ error: 'Message must be text.' })
  }

  return response.status(201).json({
    success: true,
    message: 'Thanks! A SunNext adviser will contact you shortly.',
  })
})

if (existsSync(dist)) {
  app.use(express.static(dist))
  app.use((_request, response) => response.sendFile(path.join(dist, 'index.html')))
}

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' })
  }
  console.error(error)
  return response.status(500).json({ error: 'Unable to process the request.' })
})

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
  console.log(`SunNext API running at http://localhost:${port}`)
})
