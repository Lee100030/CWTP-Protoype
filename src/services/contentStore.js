import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore'
import { db, firebaseReady } from '../config/firebase'
import { adminIsSignedIn } from './authStore'
import { replaceDataUrls } from './publishMedia'

const STORAGE_KEY = 'cwtp-site-content'
const DRAFT_KEY = 'cwtp-site-draft'
const SITE_DOC = ['site', 'content']

export function readLocalSite() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function readLocalDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeLocalSite(site) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(site))
}

export function writeLocalDraft(site) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(site))
}

export function clearLocalSite() {
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(DRAFT_KEY)
}

export async function loadRemoteSite() {
  if (!firebaseReady || !db) return null
  const snapshot = await getDoc(doc(db, ...SITE_DOC))
  return snapshot.exists() ? snapshot.data() : null
}

export async function saveRemoteSite(site) {
  if (!firebaseReady || !db) return false
  if (!adminIsSignedIn()) {
    throw new Error('Sign in to Firebase before publishing.')
  }
  const published = await replaceDataUrls(site, 'site')
  const payload = {
    ...published,
    publishedAt: new Date().toISOString(),
  }
  const size = new Blob([JSON.stringify(payload)]).size
  if (size > 900_000) {
    throw new Error('The published content is too large. Use smaller photos, then publish again.')
  }
  await setDoc(doc(db, ...SITE_DOC), payload)
  return payload
}

export async function resetRemoteSite() {
  if (!firebaseReady || !db) return false
  if (!adminIsSignedIn()) {
    throw new Error('Sign in to Firebase before restoring the published site.')
  }
  await deleteDoc(doc(db, ...SITE_DOC))
  return true
}

export { STORAGE_KEY, DRAFT_KEY }
