import { api, getToken, setToken, clearToken } from './client.js'
import { firebaseEnabled, firebaseSignIn, getFirebaseAuth } from '../firebase.js'

export async function login(email, password) {
  if (firebaseEnabled) {
    const token = await firebaseSignIn(email, password)
    setToken(token)
    const me = await api('/api/auth/me')
    return me
  }
  // dev mode: the backend accepts "dev:<email>" for the seeded users
  setToken(`dev:${email}`)
  const me = await api('/api/auth/me')
  return me
}

export async function logout() {
  clearToken()
  if (firebaseEnabled) {
    // dynamic: only reaches here when firebase SDK is installed
    try {
      const { getAuth, signOut } = await import('firebase/auth')
      const auth = await getFirebaseAuth()
      if (auth) await signOut(auth)
    } catch { }
  }
}

export async function currentUser() {
  if (!getToken()) return null
  try {
    return await api('/api/auth/me')
  } catch {
    return null
  }
}

export const authApi = { login, logout, currentUser }
export const documentsApi = {
  list: () => api('/api/documents'),
  stats: () => api('/api/documents/stats'),
  get: (id) => api(`/api/documents/${id}`),
  versions: (id) => api(`/api/documents/${id}/versions`),
  status: (id) => api(`/api/documents/${id}/status`),
  markdown: (id) => api(`/api/documents/${id}/markdown`),
  viewUrl: (id) => api(`/api/documents/${id}/view-url`),
  // streamUrl returns a backend-proxied URL that serves the file inline (no CORS/iframe issues)
  streamUrl: (id) => {
    const base = import.meta.env.VITE_API_BASE || 'http://localhost:8000'
    const token = getToken()
    // We can't pass the Bearer token in an iframe src, so embed it as a query param
    // The backend /stream endpoint reads it from the Authorization header only —
    // we therefore open this URL via a fetch+blob URL approach in the viewer.
    return `${base}/api/documents/${id}/stream`
  },
  publish: (id) => api(`/api/documents/${id}/publish`, { method: 'POST' }),
  archive: (id) => api(`/api/documents/${id}/archive`, { method: 'POST' }),
  reprocess: (id) => api(`/api/documents/${id}/reprocess`, { method: 'POST' }),
  delete: (id) => api(`/api/documents/${id}`, { method: 'DELETE' }),
  upload: (file, meta) => api('/api/documents/upload', { method: 'POST', file, body: meta })
}

export const questionsApi = {
  ask: (question, conversationId) =>
    api('/api/questions/ask', { method: 'POST', body: { question, conversationId } }),
  conversations: () => api('/api/conversations'),
  conversation: (id) => api(`/api/conversations/${id}`),
  deleteConversation: (id) => api(`/api/conversations/${id}`, { method: 'DELETE' }),
  feedback: (messageId, rating, comment = '') =>
    api('/api/feedback', { method: 'POST', body: { messageId, rating, comment } })
}
