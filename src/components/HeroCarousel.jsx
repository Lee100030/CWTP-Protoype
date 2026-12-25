import { useEffect, useMemo, useState } from 'react'
import { imagePositionStyle } from '../utils/imagePosition'

export default function HeroCarousel({ photos, intervalSeconds, fallbackImage, fallbackAlt, fallbackPosition }) {
  const slides = useMemo(() => {
    const list = (photos || []).filter((photo) => photo?.image)
    if (list.length) return list
    if (!fallbackImage) return []
    return [{ image: fallbackImage, alt: fallbackAlt || '', imagePosition: fallbackPosition }]
  }, [photos, fallbackImage, fallbackAlt, fallbackPosition])
  const intervalMs = Math.max(5, Number(intervalSeconds) || 10) * 1000
  const [index, setIndex] = useState(0)
  const activeIndex = slides.length ? index % slides.length : 0

  useEffect(() => {
    if (slides.length < 2) return undefined
    const timer = window.setInterval(() => {
      setIndex((current) => current + 1)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [slides.length, intervalMs])

  if (!slides.length) return null

  return (
    <div className="hero-carousel" data-hero-slide={activeIndex} data-hero-count={slides.length}>
      {slides.map((photo, photoIndex) => (
        <img
          key={`${photo.image}-${photoIndex}`}
          className={`hero-photo${photoIndex === activeIndex ? ' active' : ''}`}
          src={photo.image}
          alt={photoIndex === activeIndex ? photo.alt || '' : ''}
          style={imagePositionStyle(photo.imagePosition)}
        />
      ))}
      {slides.length > 1 ? (
        <div className="hero-dots" aria-hidden="true">
          {slides.map((photo, photoIndex) => (
            <span key={`${photo.image}-dot-${photoIndex}`} className={photoIndex === activeIndex ? 'active' : ''} />
          ))}
        </div>
      ) : null}
    </div>
  )
}
