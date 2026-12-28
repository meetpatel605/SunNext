import { expect, test } from '@playwright/test'

test('home page loads without authentication and shows API data', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Energy that works for your home' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Solar Panels' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Plan your next energy upgrade' })).toBeVisible()
})

test('all service routes load API data', async ({ page }) => {
  const services = [
    ['solar-panels', 'Solar Panels'],
    ['solar-batteries', 'Solar Batteries'],
    ['smart-air-conditioning', 'Smart Air-Conditioning'],
    ['hot-water', 'Hot Water'],
    ['led', 'LED'],
  ] as const

  for (const [slug, title] of services) {
    await page.goto(`/${slug}`)
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
    await expect(page.getByText('Built around your goals')).toBeVisible()
  }
})

test('rebate information and eligibility review route are available', async ({ page }) => {
  await page.goto('/rebates')
  await expect(page.getByRole('heading', { name: 'Make your energy upgrade go further' })).toBeVisible()
  await expect(page.getByText('Information on this page is general only')).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Check eligibility' })
    .click()
  await expect(page.getByRole('heading', { name: 'Check your rebate eligibility' })).toBeVisible()
  await expect(page.getByLabel('Postcode *')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Request eligibility review' })).toBeVisible()
})

test('eligibility form submits a review request and displays confirmation', async ({ page }) => {
  await page.goto('/check-eligibility')
  await page.getByLabel('Name *').fill('Test User')
  await page.getByLabel('Email *').fill('test@example.com')
  await page.getByLabel('Postcode *').fill('2000')
  await page.getByLabel('State or territory *').fill('New South Wales')
  await page.getByLabel('Property type *').selectOption('House')
  await page.getByLabel('Are you the property owner? *').selectOption('Owner')
  await page.getByLabel('Which upgrade are you considering? *').selectOption('Solar Panels')
  await page.getByLabel('Does the property already have solar? *').selectOption('No')
  await page.getByRole('button', { name: 'Request eligibility review' }).click()
  await expect(page.getByRole('status')).toContainText('Your request has been received.')
})

test('enquiry handles validation, success, and error states', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('heading', { name: 'Energy that works for your home' })).toBeVisible()

  await page.getByLabel('Name *').fill('Test User')
  await page.getByLabel('Email *').fill('test@example.com')
  await page.getByLabel('Service *').selectOption('Solar Panels')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByText('Thanks! A SunNext adviser will contact you shortly.')).toBeVisible()

  await page.route('**/api/public/enquiries', async (route) => {
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Enquiry service unavailable.' }),
    })
  })
  await page.getByLabel('Name *').fill('Test User')
  await page.getByLabel('Email *').fill('test@example.com')
  await page.getByLabel('Service *').selectOption('Solar Panels')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('alert')).toContainText('Enquiry service unavailable.')
})

test('offer appears after 30 seconds and can return to enquiry', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.clock.fastForward(30_000)
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Claim offer' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Plan your next energy upgrade' })).toBeInViewport()
})

test('install banner appears after scrolling and can be dismissed', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.removeItem('sunnext-install-dismissed')
    document.documentElement.style.scrollBehavior = 'auto'
  })
  await page.locator('footer').scrollIntoViewIfNeeded()
  await expect(page.getByRole('complementary')).toContainText('SunNext on your phone')
  await page.getByRole('button', { name: 'Dismiss' }).click()
  await expect(page.getByRole('complementary')).toBeHidden()
})

test('unknown route shows a clear API error', async ({ page }) => {
  await page.goto('/unknown-page')
  await expect(page.getByRole('alert')).toContainText('Page not found.')
})

test('health, pages, and enquiry API responses are valid', async ({ request }) => {
  const health = await request.get('/api/health')
  expect(health.status()).toBe(200)
  await expect(health.json()).resolves.toMatchObject({ status: 'ok' })

  const home = await request.get('/api/public/pages?slug=home')
  expect(home.status()).toBe(200)
  expect(await home.json()).toMatchObject({ slug: 'home', title: 'Energy that works for your home' })

  const missing = await request.get('/api/public/pages?slug=unknown')
  expect(missing.status()).toBe(404)
  await expect(missing.json()).resolves.toEqual({ error: 'Page not found.' })

  const rebates = await request.get('/api/public/pages?slug=rebates')
  expect(rebates.status()).toBe(200)
  await expect(rebates.json()).resolves.toMatchObject({
    slug: 'rebates',
    title: 'Make your energy upgrade go further',
    benefits: expect.arrayContaining([expect.arrayContaining(['Start with your location'])]),
  })

  const eligibility = await request.get('/api/public/pages?slug=check-eligibility')
  expect(eligibility.status()).toBe(200)
  await expect(eligibility.json()).resolves.toMatchObject({ slug: 'check-eligibility' })

  const missingEndpoint = await request.get('/api/unknown')
  expect(missingEndpoint.status()).toBe(404)
  await expect(missingEndpoint.json()).resolves.toEqual({ error: 'API endpoint not found.' })

  const malformed = await request.post('/api/public/enquiries', {
    headers: { 'content-type': 'application/json' },
    data: '{broken',
  })
  expect(malformed.status()).toBe(400)
  await expect(malformed.json()).resolves.toEqual({ error: 'Request body must contain valid JSON.' })

  const invalid = await request.post('/api/public/enquiries', {
    data: { name: 'A', email: 'bad', service: '' },
  })
  expect(invalid.status()).toBe(400)
  await expect(invalid.json()).resolves.toEqual({ error: 'Please enter your name.' })

  const success = await request.post('/api/public/enquiries', {
    data: { name: 'Test User', email: 'test@example.com', service: 'Solar Panels' },
  })
  expect(success.status()).toBe(201)
  await expect(success.json()).resolves.toMatchObject({ success: true })
})
