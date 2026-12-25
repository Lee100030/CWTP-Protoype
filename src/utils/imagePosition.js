export const DEFAULT_IMAGE_POSITION = '50% 50%'

export function parseImagePosition(value) {
  const [rawX, rawY] = String(value || DEFAULT_IMAGE_POSITION).trim().split(/\s+/)
  const x = Number.parseInt(rawX, 10)
  const y = Number.parseInt(rawY, 10)
  return {
    x: Number.isFinite(x) ? Math.min(100, Math.max(0, x)) : 50,
    y: Number.isFinite(y) ? Math.min(100, Math.max(0, y)) : 50,
  }
}

export function formatImagePosition(x, y) {
  return `${Math.min(100, Math.max(0, Math.round(x)))}% ${Math.min(100, Math.max(0, Math.round(y)))}%`
}

export function imagePositionStyle(value) {
  return { objectPosition: value || DEFAULT_IMAGE_POSITION }
}
