// Central fetch wrapper: attaches the auth token, parses errors uniformly.
const BASE = import.meta.env.VITE_API_BASE || ''

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function getToken() {
  return localStorage.getItem('hrmitra_token') || ''
}

export function setToken(token) {
  localStorage.setItem('hrmitra_token', token)
}

export function clearToken() {
  localStorage.removeItem('hrmitra_token')
}

export async function api(path, { method = 'GET', body, file } = {}) {
  const headers = { Authorization: `Bearer ${getToken()}` }
  let payload
  if (file) {
    payload = new FormData()
    payload.append('file', file)
    Object.entries(body || {}).forEach(([k, v]) => payload.append(k, v))
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const res = await fetch(`${BASE}${path}`, { method, headers, body: payload })
  if (res.status === 401) {
    clearToken()
  }
  let data = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON error body */
  }
  if (!res.ok) {
    throw new ApiError(res.status, (data && (data.detail || data.message)) || `Request failed (${res.status})`)
  }
  return data
}
