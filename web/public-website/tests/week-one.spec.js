import { expect, test } from '@playwright/test'

test('home and all service routes load API data', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Energy that works for your home' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Solar Panels' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Plan your next energy upgrade' })).toBeVisible()
  for (const [slug, title] of [
    ['solar-panels', 'Solar Panels'],
    ['solar-batteries', 'Solar Batteries'],
    ['smart-air-conditioning', 'Smart Air-Conditioning'],
    ['hot-water', 'Hot Water'],
    ['led', 'LED'],
  ]) {
    await page.goto(`/${slug}`)
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
  }
})

test('rebate and eligibility pages work', async ({ page }) => {
  await page.goto('/rebates')
  await expect(page.getByRole('heading', { name: 'Make your energy upgrade go further' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Check eligibility' }).click()
  await expect(page.getByRole('heading', { name: 'Check your rebate eligibility' })).toBeVisible()
  await expect(page.getByLabel('Postcode *')).toBeVisible()
})

test('eligibility form submits successfully', async ({ page }) => {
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

test('enquiry success and error states work', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Name *').fill('Test User')
  await page.getByLabel('Email *').fill('test@example.com')
  await page.getByLabel('Service *').selectOption('Solar Panels')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByText('Thanks! A SunNext adviser will contact you shortly.')).toBeVisible()

  await page.route('**/api/public/enquiries', (route) => route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ error: 'Enquiry service unavailable.' }),
  }))
  await page.getByLabel('Name *').fill('Test User')
  await page.getByLabel('Email *').fill('test@example.com')
  await page.getByLabel('Service *').selectOption('Solar Panels')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('alert')).toContainText('Enquiry service unavailable.')
})

test('offer and unknown route behavior work', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.clock.fastForward(30000)
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Claim offer' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.goto('/unknown-page')
  await expect(page.getByRole('alert')).toContainText('Page not found.')
})

test('public API responses are valid', async ({ request }) => {
  const health = await request.get('/api/health')
  expect(health.status()).toBe(200)
  await expect(health.json()).resolves.toMatchObject({ status: 'ok' })
  const home = await request.get('/api/public/pages?slug=home')
  expect(home.status()).toBe(200)
  await expect(home.json()).resolves.toMatchObject({ slug: 'home' })
  const rebates = await request.get('/api/public/pages?slug=rebates')
  expect(rebates.status()).toBe(200)
  await expect(rebates.json()).resolves.toMatchObject({ slug: 'rebates' })
  expect((await request.get('/api/public/pages?slug=unknown')).status()).toBe(404)

  const malformed = await request.post('/api/public/enquiries', {
    headers: { 'content-type': 'application/json' },
    data: '{broken',
  })
  expect(malformed.status()).toBe(400)
  const success = await request.post('/api/public/enquiries', {
    data: { name: 'Test User', email: 'test@example.com', service: 'Solar Panels' },
  })
  expect(success.status()).toBe(201)
})
