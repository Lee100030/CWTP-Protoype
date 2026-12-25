import { useEffect, useMemo, useState } from 'react'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

export default function BackgroundCarousel() {
  const { site } = useSite()
  const photos = useMemo(
    () => (site.background?.photos || []).filter((photo) => photo?.image),
    [site.background],
  )
  const intervalMs = Math.max(5, Number(site.background?.intervalSeconds) || 60) * 1000
  const [index, setIndex] = useState(0)
  const activeIndex = photos.length ? index % photos.length : 0

  useEffect(() => {
    if (photos.length < 2) return undefined
    const timer = window.setInterval(() => {
      setIndex((current) => current + 1)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [photos.length, intervalMs])

  if (!photos.length) return null

  return (
    <div className="bg-carousel" aria-hidden="true" data-bg-slide={activeIndex} data-bg-count={photos.length}>
      {photos.map((photo, photoIndex) => (
        <img
          key={`${photo.image}-${photoIndex}`}
          src={photo.image}
          alt=""
          className={photoIndex === activeIndex ? 'active' : ''}
          style={imagePositionStyle(photo.imagePosition)}
        />
      ))}
      <div className="bg-wash" />
    </div>
  )
}
