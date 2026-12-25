import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const ADMIN_EMAIL = 'admin@cwtp-companion.firebaseapp.com'

const missingConfig = Object.values(firebaseConfig).some((value) => !value)

let app = null
let db = null
let storage = null
let auth = null

if (missingConfig) {
  console.warn(
    'Firebase keys are missing. Photos and page content stay in this browser until .env.local is filled in.',
  )
} else {
  app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  storage = getStorage(app)
  auth = getAuth(app)
}

export const firebaseReady = Boolean(db && storage && auth)
export { app, db, storage, auth }
