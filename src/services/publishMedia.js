import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { firebaseReady, storage } from '../config/firebase'

function dataUrlToBlob(dataUrl) {
  const [header, body] = dataUrl.split(',')
  const mime = header.match(/data:(.*?);/)?.[1] || 'image/jpeg'
  const binary = atob(body)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return new Blob([bytes], { type: mime })
}

export async function uploadPublishedImage(dataUrl, name = 'photo') {
  if (!firebaseReady || !storage || !dataUrl.startsWith('data:image/')) return dataUrl
  try {
    const blob = dataUrlToBlob(dataUrl)
    const extension = blob.type.includes('png') ? 'png' : 'jpg'
    const path = `media/${name}-${Date.now()}.${extension}`
    const fileRef = ref(storage, path)
    await uploadBytes(fileRef, blob, { contentType: blob.type })
    return await getDownloadURL(fileRef)
  } catch {
    return dataUrl
  }
}

export async function replaceDataUrls(value, trail = 'photo') {
  if (typeof value === 'string' && value.startsWith('data:image/')) {
    return uploadPublishedImage(value, trail.replace(/[^a-z0-9]+/gi, '-').toLowerCase())
  }
  if (Array.isArray(value)) {
    const next = []
    for (let index = 0; index < value.length; index += 1) {
      next.push(await replaceDataUrls(value[index], `${trail}-${index}`))
    }
    return next
  }
  if (value && typeof value === 'object') {
    const next = {}
    for (const [key, item] of Object.entries(value)) {
      next[key] = await replaceDataUrls(item, `${trail}-${key}`)
    }
    return next
  }
  return value
}
