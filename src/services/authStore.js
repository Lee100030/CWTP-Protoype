import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { ADMIN_EMAIL, auth, firebaseReady } from '../config/firebase'

export async function signInAdmin(password) {
  if (!firebaseReady || !auth) return { ok: true, remote: false }
  try {
    await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password)
    return { ok: true, remote: true }
  } catch (error) {
    const code = error?.code || ''
    if (code === 'auth/configuration-not-found' || code === 'auth/operation-not-allowed') {
      return {
        ok: false,
        remote: false,
        message: 'Firebase Authentication is not turned on yet. Open the Firebase console, click Authentication, then Get started and enable Email/Password.',
      }
    }
    if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
      return {
        ok: false,
        remote: false,
        message: 'The Firebase admin account is not ready yet. Enable Email/Password in Firebase Authentication, then try again.',
      }
    }
    return {
      ok: false,
      remote: false,
      message: 'Firebase sign-in failed. Check the Authentication settings, then try again.',
    }
  }
}

export async function signOutAdmin() {
  if (!firebaseReady || !auth) return
  await signOut(auth)
}

export function watchAdminAuth(callback) {
  if (!firebaseReady || !auth) {
    callback(null)
    return () => {}
  }
  return onAuthStateChanged(auth, callback)
}

export function adminIsSignedIn() {
  return Boolean(auth?.currentUser)
}
