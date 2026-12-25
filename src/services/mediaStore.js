import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore'
import { deleteObject, ref } from 'firebase/storage'
import { db, firebaseReady, storage } from '../config/firebase'
import { seedMedia } from '../data/seedMedia'
import { adminIsSignedIn } from './authStore'
import { uploadPublishedImage } from './publishMedia'
import { blobToDataUrl, fileToBlob } from '../utils/image'

const DB_NAME = 'cwtp-media'
const STORE = 'items'
const HIDDEN_KEY = 'cwtp-media-hidden'

function readHiddenIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function writeHiddenIds(ids) {
  localStorage.setItem(HIDDEN_KEY, JSON.stringify([...new Set(ids)]))
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function readLocalItems() {
  const dbHandle = await openDb()
  return new Promise((resolve, reject) => {
    const request = dbHandle.transaction(STORE, 'readonly').objectStore(STORE).getAll()
    request.onsuccess = () => resolve(request.result || [])
    request.onerror = () => reject(request.error)
  })
}

async function writeLocalItem(item) {
  const dbHandle = await openDb()
  return new Promise((resolve, reject) => {
    const request = dbHandle.transaction(STORE, 'readwrite').objectStore(STORE).put(item)
    request.onsuccess = () => resolve(item)
    request.onerror = () => reject(request.error)
  })
}

async function deleteLocalItem(id) {
  const dbHandle = await openDb()
  return new Promise((resolve, reject) => {
    const request = dbHandle.transaction(STORE, 'readwrite').objectStore(STORE).delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

function mergeLibrary(uploaded) {
  const hidden = new Set(readHiddenIds())
  const extras = uploaded.filter((item) => item?.url && !seedMedia.some((seed) => seed.url === item.url))
  return [...extras, ...seedMedia.filter((item) => !hidden.has(item.id))]
}

export async function loadMediaLibrary() {
  const localItems = await readLocalItems().catch(() => [])
  if (!firebaseReady || !db) return mergeLibrary(localItems)

  try {
    const snapshot = await getDocs(collection(db, 'media'))
    const remoteItems = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
    return mergeLibrary(remoteItems.length ? remoteItems : localItems)
  } catch {
    return mergeLibrary(localItems)
  }
}

export async function uploadMediaFiles(files, keepPng = false) {
  const uploaded = []
  for (const file of files) {
    const blob = await fileToBlob(file, 1400, keepPng || file.type === 'image/png')
    const id = `upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const name = file.name.replace(/\.[^.]+$/, '') || 'Uploaded photo'
    let url = await blobToDataUrl(blob)
    let storagePath = ''

    const item = {
      id,
      name,
      url,
      seed: false,
      storagePath,
      createdAt: Date.now(),
    }
    await writeLocalItem(item)
    uploaded.push(item)
  }
  return uploaded
}

export async function publishMediaLibrary() {
  if (!firebaseReady || !db || !adminIsSignedIn()) return []
  const localItems = await readLocalItems().catch(() => [])
  const published = []
  for (const item of localItems) {
    const url = item.url?.startsWith('data:image/')
      ? await uploadPublishedImage(item.url, item.id)
      : item.url
    const next = { ...item, url, storagePath: url === item.url ? item.storagePath || '' : `media/${item.id}` }
    await writeLocalItem(next)
    await setDoc(doc(db, 'media', item.id), next)
    published.push(next)
  }
  return published
}

export async function deleteMediaItem(item) {
  if (!item) return
  if (item.seed) {
    writeHiddenIds([...readHiddenIds(), item.id])
    return
  }
  await deleteLocalItem(item.id)
  if (firebaseReady && db) {
    try {
      await deleteDoc(doc(db, 'media', item.id))
    } catch {
      // Local delete already succeeded.
    }
  }
  if (firebaseReady && storage && item.storagePath) {
    try {
      await deleteObject(ref(storage, item.storagePath))
    } catch {
      // The library entry is already removed.
    }
  }
}
