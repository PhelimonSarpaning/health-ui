// API utility functions for making authenticated requests

const API_BASE_URL = 'http://127.0.0.1:8000'

/**
 * Make an authenticated API request
 * @param {string} endpoint - API endpoint (e.g., '/api/patients')
 * @param {Object} options - Fetch options
 * @param {string} token - JWT access token
 * @returns {Promise<Response>}
 */
export const authenticatedFetch = async (endpoint, options = {}, token = null) => {
  // Get token from localStorage if not provided
  const accessToken = token || localStorage.getItem('access_token')

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken && { 'Authorization': `Bearer ${accessToken}` }),
      ...options.headers,
    },
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`

  const response = await fetch(url, config)

  // Handle unauthorized responses
  if (response.status === 401) {
    // Token expired or invalid - clear storage and redirect to login
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    throw new Error('Authentication expired. Please login again.')
  }

  return response
}

/**
 * GET request with authentication
 */
export const apiGet = async (endpoint, token = null) => {
  return authenticatedFetch(endpoint, { method: 'GET' }, token)
}

/**
 * POST request with authentication
 */
export const apiPost = async (endpoint, data, token = null) => {
  return authenticatedFetch(
    endpoint,
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
    token
  )
}

/**
 * PUT request with authentication
 */
export const apiPut = async (endpoint, data, token = null) => {
  return authenticatedFetch(
    endpoint,
    {
      method: 'PUT',
      body: JSON.stringify(data),
    },
    token
  )
}

/**
 * DELETE request with authentication
 */
export const apiDelete = async (endpoint, token = null) => {
  return authenticatedFetch(endpoint, { method: 'DELETE' }, token)
}

/**
 * PATCH request with authentication
 */
export const apiPatch = async (endpoint, data, token = null) => {
  return authenticatedFetch(
    endpoint,
    {
      method: 'PATCH',
      body: JSON.stringify(data),
    },
    token
  )
}
