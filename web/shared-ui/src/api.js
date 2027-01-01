async function request(url, options) {
  const response = await fetch(url, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.')
  return data
}

export function getPage(slug) {
  return request(`/api/public/pages?slug=${encodeURIComponent(slug)}`)
}

export function getServices() {
  return request('/api/public/pages?slug=services')
}

export function submitEnquiry(enquiry) {
  return request('/api/public/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(enquiry),
  })
}
