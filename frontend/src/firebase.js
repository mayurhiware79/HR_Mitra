// Firebase is used only when public client config is provided via .env.
// Only public key material lives here — secrets are backend-only.

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

// All four fields must be present for Firebase Auth to work.
// If only projectId is set (backend-only Firebase), fall back to dev-token mode.
export const firebaseEnabled = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId
)

let _auth = null

export async function getFirebaseAuth() {
  if (!firebaseEnabled) return null
  if (_auth) return _auth
  const { initializeApp, getApps, getApp } = await import('firebase/app')
  const { getAuth } = await import('firebase/auth')
  const app = getApps().length ? getApp() : initializeApp(config)
  _auth = getAuth(app)
  return _auth
}

export async function firebaseSignIn(email, password) {
  const { signInWithEmailAndPassword } = await import('firebase/auth')
  const auth = await getFirebaseAuth()
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user.getIdToken()
}
