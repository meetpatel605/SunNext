export function notFoundApi(_request, response) {
  response.status(404).json({ error: 'API endpoint not found.' })
}

export function errorHandler(error, _request, response, _next) {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' })
  }
  if (error.status === 413 || error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body is too large.' })
  }
  console.error(error)
  return response.status(500).json({ error: 'Unable to process the request.' })
}
