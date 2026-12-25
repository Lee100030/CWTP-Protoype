import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { imagePositionStyle } from '../utils/imagePosition'

const PLACEHOLDER_COPY = [
  'This detail can be added in admin. Confirm current information with the CWTP office.',
  'Contact the CWTP office for more information about this profile.',
]

function cleanValue(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text || PLACEHOLDER_COPY.includes(text)) return ''
  return text
}

function facebookHref(value) {
  const text = cleanValue(value)
  if (!text) return ''
  const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`
  try {
    const url = new URL(withProtocol)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    return url.href
  } catch {
    return ''
  }
}

function Detail({ title, value, empty }) {
  return (
    <section className="profile-detail">
      <h3>{title}</h3>
      <p className={value ? undefined : 'profile-missing'}>{value || empty}</p>
    </section>
  )
}

export default function ProfileModal({ person, chrome, onClose, shape = 'portrait' }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    function onKey(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  if (!person) return null

  const role = cleanValue(person.role)
  const bio = cleanValue(person.bio)
  const profile = bio && bio !== role ? bio : ''
  const familyInfo = cleanValue(person.familyInfo)
  const fundsNeeded = cleanValue(person.fundsNeeded)
  const favoriteVerse = cleanValue(person.favoriteVerse)
  const facebookUrl = facebookHref(person.facebook)
  const missing = chrome.profileMissing
  const hasMissing = ![profile, familyInfo, fundsNeeded, favoriteVerse, facebookUrl].every(Boolean)

  return createPortal(
    <div className="profile-overlay" onClick={onClose}>
      <div
        className={shape === 'landscape' ? 'profile-modal landscape' : 'profile-modal'}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-name"
        onClick={(event) => event.stopPropagation()}
      >
        <button ref={closeRef} className="profile-close" type="button" onClick={onClose}>
          {chrome.profileClose}
        </button>
        <div className="profile-hero">
          <span className={shape === 'landscape' ? 'person-photo landscape' : 'person-photo'}>
            {person.photo ? <img src={person.photo} alt="" style={imagePositionStyle(person.photoPosition)} /> : <div className="person-fallback" aria-hidden="true" />}
          </span>
          <div>
            <p className="kicker">{chrome.profileKicker}</p>
            <h2 id="profile-name">{person.name}</h2>
            {role ? <p className="profile-role">{role}</p> : null}
          </div>
        </div>
        <Detail title={chrome.profileInfoTitle} value={profile} empty={missing} />
        <Detail title={chrome.profileFamilyTitle} value={familyInfo} empty={missing} />
        <Detail title={chrome.profileFundsTitle} value={fundsNeeded} empty={missing} />
        <Detail title={chrome.profileVerseTitle} value={favoriteVerse} empty={missing} />
        <section className="profile-detail">
          <h3>{chrome.profileFacebookTitle || 'Facebook'}</h3>
          {facebookUrl ? (
            <p>
              <a className="profile-facebook" href={facebookUrl} target="_blank" rel="noreferrer">
                {chrome.profileFacebookLink || 'Open Facebook profile'}
              </a>
            </p>
          ) : (
            <p className="profile-missing">{missing}</p>
          )}
        </section>
        {hasMissing ? <p className="profile-note">{chrome.profileEmpty}</p> : null}
      </div>
    </div>,
    document.body,
  )
}
