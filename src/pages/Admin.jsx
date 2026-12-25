import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MediaPicker from '../components/MediaPicker'
import { useMedia } from '../context/MediaContext'
import { useSite } from '../context/SiteContext'
import { seedSite } from '../data/site'
import { firebaseReady } from '../config/firebase'
import { adminIsSignedIn, signInAdmin, signOutAdmin } from '../services/authStore'
import { publishMediaLibrary } from '../services/mediaStore'
import { DEFAULT_IMAGE_POSITION, formatImagePosition, parseImagePosition } from '../utils/imagePosition'

const SESSION_KEY = 'cwtp-admin-session'
const HISTORY_LIMIT = 40
const COALESCE_MS = 600
const TABS = [
  ['photos', 'Photo library'],
  ['theme', 'Colors and photos'],
  ['chrome', 'Page labels'],
  ['org', 'Organization'],
  ['home', 'Home'],
  ['about', 'About'],
  ['programs', 'Programs'],
  ['communities', 'Community'],
  ['missionaries', 'Missionaries'],
  ['teams', 'Teams'],
  ['partner', 'Partner'],
  ['donate', 'Donate'],
  ['contact', 'Contact'],
  ['stories', 'Stories'],
]

const TEAM_GROUPS = [
  ['board', 'Board of Trustees'],
  ['leadership', 'Leadership Council'],
  ['shepherding', 'Shepherding Team'],
  ['missionaryFamilies', 'Missionary Families'],
  ['singles', 'Singles'],
  ['teams', 'Missionary Teams'],
  ['churchPlantingDept', 'Church planting Department'],
  ['ictDept', 'ICT Department'],
  ['adminTeam', 'Admin Department'],
  ['finance', 'Finance Team'],
]

const PERSON_BLANK = { id: '', name: '', role: '', photo: '', photoPosition: '50% 50%', bio: '', familyInfo: '', fundsNeeded: '', favoriteVerse: '', facebook: '' }
const COMMUNITY_BLANK = { name: '', location: '', role: 'Church planting', photo: '', photoPosition: '50% 50%', bio: '', familyInfo: '', fundsNeeded: '', favoriteVerse: '', facebook: '' }
const COMMUNITY_LABELS = { name: 'Title' }

const CHROME_GROUPS = [
  ['menu', 'Menu and page titles', ['siteTitle', 'siteDescription', 'skipLabel', 'menuLabel', 'closeLabel', 'navHome', 'navAbout', 'navPrograms', 'navCommunity', 'navTeams', 'navPartner', 'navContact', 'navDonate']],
  ['office', 'Phone, email, and account labels', ['phoneLabel', 'emailLabel', 'accountNameLabel', 'accountNumberLabel']],
  ['profile', 'Profile window', ['profileOpenHint', 'profileKicker', 'profileInfoTitle', 'profileFamilyTitle', 'profileFundsTitle', 'profileVerseTitle', 'profileFacebookTitle', 'profileFacebookLink', 'profileMissing', 'profileEmpty', 'profileClose']],
  ['contact', 'Contact form labels', ['contactName', 'contactEmail', 'contactTopic', 'contactMessage', 'contactFallback', 'topicGeneral', 'topicPlanting', 'topicMissionary', 'topicVolunteer', 'topicDonation']],
  ['missing', 'Missing page labels', ['backToPrograms', 'backHome', 'notFoundKicker', 'notFoundTitle', 'notFoundButton']],
]

const ORG_DETAIL_KEYS = ['name', 'legalName', 'shortName', 'vision', 'mission', 'intro', 'address', 'phone', 'email', 'usaDonateUrl', 'videoId']
const ORG_LOGO_KEYS = ['logo', 'footerLogo']

const LABELS = {
  gradientFrom: 'Page background, first color',
  gradientVia: 'Page background, middle color',
  gradientTo: 'Page background, last color',
  headerFrom: 'Header, first color',
  headerTo: 'Header, last color',
  statsFrom: 'Numbers band, first color',
  statsTo: 'Numbers band, last color',
  giveFrom: 'Giving band, first color',
  giveTo: 'Giving band, last color',
  intervalSeconds: 'Seconds between photos',
  heroIntervalSeconds: 'Seconds between home photos',
  image: 'Photo',
  alt: 'Photo description',
  name: 'Name',
  legalName: 'Legal name',
  shortName: 'Short name',
  vision: 'Vision',
  mission: 'Mission',
  intro: 'Introduction',
  address: 'Address',
  phone: 'Phone',
  email: 'Email',
  usaDonateUrl: 'CWTP USA website',
  videoId: 'YouTube video ID',
  logo: 'Header logo',
  footerLogo: 'Footer logo',
  label: 'Label',
  href: 'Link',
  heroImage: 'Banner photo',
  heroAlt: 'Banner photo description',
  kicker: 'Small heading',
  title: 'Title',
  lead: 'Introduction',
  donateLabel: 'Donate button',
  workLabel: 'See the work button',
  visionKicker: 'Vision label',
  visionText: 'Vision text',
  missionKicker: 'Mission label',
  missionText: 'Mission text',
  distinctivesKicker: 'Distinctives label',
  distinctivesTitle: 'Distinctives heading',
  programsKicker: 'Programs label',
  programsTitle: 'Programs heading',
  programsLink: 'All programs link',
  historyKicker: 'History label',
  historyTitle: 'History heading',
  storiesKicker: 'Stories label',
  storiesTitle: 'Stories heading',
  videoKicker: 'Video label',
  videoTitle: 'Video heading',
  videoText: 'Video description',
  giveKicker: 'Giving label',
  giveTitle: 'Giving heading',
  giveDonateLabel: 'Giving donate button',
  givePartnerLabel: 'Other ways to join button',
  povertyKicker: 'Poverty label',
  povertyTitle: 'Poverty heading',
  povertyNote: 'Poverty note',
  successKicker: 'Success label',
  successTitle: 'Success heading',
  successIntro: 'Success introduction',
  personalTitle: 'Personal success heading',
  personalText: 'Personal success text',
  communityTitle: 'Community success heading',
  communityText: 'Community success text',
  botTitle: 'Board of Trustees heading',
  leadershipTitle: 'Leadership Council heading',
  shepherdingTitle: 'Shepherding Team heading',
  familiesTitle: 'Missionaries and Families heading',
  singlesTitle: 'Singles heading',
  teamsTitle: 'Missionary Teams heading',
  churchPlantingTitle: 'Church planting Department heading',
  ictTitle: 'ICT Department heading',
  adminTitle: 'Admin Department heading',
  financeTitle: 'Finance Team heading',
  contributionKicker: 'Contribution label',
  contributionTitle: 'Contribution heading',
  plantKicker: 'Church-planting label',
  plantTitle: 'Church-planting heading',
  plantText1: 'Church-planting paragraph 1',
  plantText2: 'Church-planting paragraph 2',
  plantButton: 'Church-planting button',
  missionaryKicker: 'Missionary label',
  missionaryTitle: 'Missionary heading',
  missionaryLead: 'Missionary contact lead-in',
  missionaryOr: 'Missionary contact “or”',
  volunteerKicker: 'Volunteer label',
  volunteerTitle: 'Volunteer heading',
  volunteerText: 'Volunteer text',
  volunteerButton: 'Volunteer button',
  phKicker: 'Philippines label',
  phTitle: 'Philippines heading',
  phText: 'Philippines instructions',
  usaKicker: 'United States and Canada label',
  usaTitle: 'United States and Canada heading',
  usaText: 'United States and Canada text',
  usaButton: 'CWTP USA button',
  officeTitle: 'Office heading',
  followTitle: 'Follow heading',
  formTitle: 'Form heading',
  formText: 'Form introduction',
  formButton: 'Form button',
  visitTitle: 'Visit heading',
  giveTitleFooter: 'Give heading',
  giveText: 'Giving note',
  copyright: 'Copyright line',
  siteTitle: 'Browser tab title',
  siteDescription: 'Search description',
  skipLabel: 'Skip to content',
  menuLabel: 'Menu button',
  closeLabel: 'Close button',
  navHome: 'Home menu item',
  navAbout: 'About menu item',
  navPrograms: 'Programs menu item',
  navCommunity: 'Community menu item',
  navTeams: 'Teams menu item',
  navPartner: 'Partner menu item',
  navContact: 'Contact menu item',
  navDonate: 'Donate menu item',
  phoneLabel: 'Phone label',
  emailLabel: 'Email label',
  accountNameLabel: 'Account name label',
  accountNumberLabel: 'Account number label',
  backToPrograms: 'Back to programs',
  backHome: 'Back home',
  notFoundKicker: 'Missing page label',
  notFoundTitle: 'Missing page heading',
  notFoundButton: 'Missing page button',
  contactName: 'Name field',
  contactEmail: 'Email field',
  contactTopic: 'Topic field',
  contactMessage: 'Message field',
  contactFallback: 'Email fallback note',
  topicGeneral: 'General question topic',
  topicPlanting: 'Church-planting topic',
  topicMissionary: 'Missionary topic',
  topicVolunteer: 'Volunteer topic',
  topicDonation: 'Donation topic',
  profileOpenHint: 'View profile link',
  profileKicker: 'Profile label',
  profileInfoTitle: 'Ministry profile heading',
  profileFamilyTitle: 'Family information heading',
  profileFundsTitle: 'Ministry support heading',
  profileVerseTitle: 'Favorite scripture heading',
  profileFacebookTitle: 'Facebook heading',
  profileFacebookLink: 'Facebook link text',
  profileMissing: 'Missing detail message',
  profileEmpty: 'Office contact message',
  profileClose: 'Close profile button',
  value: 'Figure',
  year: 'Year',
  text: 'Text',
  summary: 'Summary',
  slug: 'Page address',
  hero: 'Banner photo',
  excerpt: 'Short summary',
  role: 'Role',
  location: 'Location',
  photo: 'Photo',
  bio: 'Ministry profile',
  familyInfo: 'Family information',
  fundsNeeded: 'Ministry support requirement',
  favoriteVerse: 'Favorite scripture',
  facebook: 'Facebook link',
  accountName: 'Account name',
  accountType: 'Account type',
  accountNumber: 'Account number',
}

const HELP = {
  slug: 'This becomes the page link. Use lowercase words with hyphens, such as church-planting.',
  videoId: 'Use only the ID from the YouTube link, the part after watch?v=.',
  intervalSeconds: 'How long each background photo stays on screen.',
  heroIntervalSeconds: 'How long each home banner photo stays on screen.',
  povertyNote: 'Leave this blank if you do not want a note under the poverty figures.',
  image: 'Upload a photo, or paste a photo address.',
  photo: 'Upload a photo, or paste a photo address.',
  heroImage: 'Upload a photo, or paste a photo address.',
  hero: 'Upload a photo, or paste a photo address.',
  logo: 'Upload a logo, or paste a logo address.',
  footerLogo: 'Upload a logo, or paste a logo address.',
  facebook: 'Paste the Facebook profile link, such as https://www.facebook.com/name.',
}

const FIELD_ORDER = [
  'name',
  'location',
  'role',
  'photo',
  'title',
  'slug',
  'kicker',
  'year',
  'value',
  'href',
  'image',
  'hero',
  'alt',
  'summary',
  'excerpt',
  'intro',
  'text',
  'bio',
  'familyInfo',
  'fundsNeeded',
  'favoriteVerse',
  'facebook',
  'body',
  'blocks',
]

function orderedEntries(item) {
  return Object.entries(item).sort(([left], [right]) => {
    const leftIndex = FIELD_ORDER.indexOf(left)
    const rightIndex = FIELD_ORDER.indexOf(right)
    if (leftIndex === -1 && rightIndex === -1) return 0
    if (leftIndex === -1) return 1
    if (rightIndex === -1) return -1
    return leftIndex - rightIndex
  })
}

const AREA_KEYS = new Set([
  'intro',
  'address',
  'lead',
  'text',
  'summary',
  'excerpt',
  'bio',
  'familyInfo',
  'fundsNeeded',
  'favoriteVerse',
  'siteDescription',
  'contactFallback',
  'videoText',
  'visionText',
  'missionText',
  'successIntro',
  'personalText',
  'communityText',
  'plantText1',
  'plantText2',
  'volunteerText',
  'phText',
  'usaText',
  'formText',
  'giveText',
  'profileEmpty',
  'povertyNote',
  'label',
])

function readSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function friendlyLabel(key) {
  if (LABELS[key]) return LABELS[key]
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase())
}

function useContinuousValue(value) {
  const inputRef = useRef(null)
  const cursorRef = useRef(null)
  const focusedRef = useRef(false)
  const [focused, setFocused] = useState(false)
  const [local, setLocal] = useState(value ?? '')

  useEffect(() => {
    if (!focusedRef.current) setLocal(value ?? '')
  }, [value])

  useLayoutEffect(() => {
    const node = inputRef.current
    if (!focused || !node || cursorRef.current == null) return
    const position = Math.min(cursorRef.current, node.value.length)
    node.setSelectionRange(position, position)
  })

  return {
    inputRef,
    displayValue: focused ? local : (value ?? ''),
    onFocus: () => {
      focusedRef.current = true
      setFocused(true)
      setLocal(value ?? '')
    },
    onBlur: () => {
      focusedRef.current = false
      setFocused(false)
      cursorRef.current = null
      setLocal(value ?? '')
    },
    onInput: (event, onChange) => {
      cursorRef.current = event.target.selectionStart
      setLocal(event.target.value)
      onChange(event.target.value)
    },
  }
}

function Field({ label, value, onChange, type = 'text', help, inputMode }) {
  const input = useContinuousValue(value)
  return (
    <label className="admin-field">
      <span>{label}</span>
      {help ? <small>{help}</small> : null}
      <input
        ref={input.inputRef}
        type={type}
        inputMode={inputMode}
        value={input.displayValue}
        onFocus={input.onFocus}
        onBlur={input.onBlur}
        onChange={(event) => input.onInput(event, onChange)}
      />
    </label>
  )
}

function AdminSelect({ label, value, onChange, choices, help }) {
  const groups = []
  for (const choice of choices) {
    const group = choice.group || ''
    const last = groups[groups.length - 1]
    if (!last || last.name !== group) groups.push({ name: group, choices: [choice] })
    else last.choices.push(choice)
  }

  return (
    <label className="admin-field admin-picker">
      <span>{label}</span>
      {help ? <small>{help}</small> : null}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {groups.map((group) =>
          group.name ? (
            <optgroup key={group.name} label={group.name}>
              {group.choices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.label}
                </option>
              ))}
            </optgroup>
          ) : (
            group.choices.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {choice.label}
              </option>
            ))
          ),
        )}
      </select>
    </label>
  )
}

function pickFields(data, keys) {
  return Object.fromEntries(keys.filter((key) => key in (data || {})).map((key) => [key, data[key]]))
}

function itemLabel(item, titleKey, fallback) {
  return item?.[titleKey] || item?.name || item?.year || item?.value || item?.title || item?.alt || item?.label || fallback
}

function listChoices(prefix, items, titleKey, addLabel, group) {
  return [
    ...(items || []).map((item, index) => ({
      id: `${prefix}:${index}`,
      label: itemLabel(item, titleKey, 'Untitled'),
      group,
    })),
    { id: `${prefix}:add`, label: addLabel, group },
  ]
}

function parseListChoice(choice, prefix) {
  if (choice === `${prefix}:add`) return { add: true }
  const match = String(choice || '').match(new RegExp(`^${prefix}:(\\d+)$`))
  return match ? { index: Number(match[1]) } : null
}

function Area({ label, value, onChange, help }) {
  const input = useContinuousValue(value)
  return (
    <label className="admin-field">
      <span>{label}</span>
      {help ? <small>{help}</small> : null}
      <textarea
        ref={input.inputRef}
        rows="2"
        value={input.displayValue}
        onFocus={input.onFocus}
        onBlur={input.onBlur}
        onChange={(event) => input.onInput(event, onChange)}
      />
    </label>
  )
}

function previewKind(key) {
  if (key === 'photo') return 'profile'
  if (key === 'hero' || key.toLowerCase().includes('hero')) return 'banner'
  return 'card'
}

function drawnImageBox(photo) {
  const rect = photo.getBoundingClientRect()
  const naturalWidth = photo.naturalWidth || rect.width
  const naturalHeight = photo.naturalHeight || rect.height
  const scale = Math.min(rect.width / naturalWidth, rect.height / naturalHeight)
  const width = naturalWidth * scale
  const height = naturalHeight * scale
  return {
    rect,
    width,
    height,
    left: (rect.width - width) / 2,
    top: (rect.height - height) / 2,
  }
}

function ImageField({ label, value, onChange, help, position, onPositionChange, preview = 'card', keepPng = false }) {
  const { uploadFiles } = useMedia()
  const [error, setError] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [focusStyle, setFocusStyle] = useState({ left: '50%', top: '50%' })
  const photoRef = useRef(null)
  const point = parseImagePosition(position)

  useEffect(() => {
    const photo = photoRef.current
    if (!photo || !onPositionChange) return undefined
    function placeDot() {
      if (!photo.naturalWidth) return
      const box = drawnImageBox(photo)
      setFocusStyle({
        left: `${box.left + (point.x / 100) * box.width}px`,
        top: `${box.top + (point.y / 100) * box.height}px`,
      })
    }
    placeDot()
    photo.addEventListener('load', placeDot)
    window.addEventListener('resize', placeDot)
    return () => {
      photo.removeEventListener('load', placeDot)
      window.removeEventListener('resize', placeDot)
    }
  }, [value, point.x, point.y, onPositionChange])

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const uploaded = await uploadFiles([file], keepPng)
      if (uploaded[0]) onChange(uploaded[0].url)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function removePhoto() {
    if (!window.confirm('Remove this photo?')) return
    onChange('')
    setError('')
  }

  function setPoint(nextX, nextY) {
    onPositionChange?.(formatImagePosition(nextX, nextY))
  }

  function handlePreviewClick(event) {
    if (!onPositionChange) return
    const photo = photoRef.current
    if (!photo) return
    const box = drawnImageBox(photo)
    const offsetX = box.rect.left + box.left
    const offsetY = box.rect.top + box.top
    if (
      event.clientX < offsetX ||
      event.clientX > offsetX + box.width ||
      event.clientY < offsetY ||
      event.clientY > offsetY + box.height
    ) {
      return
    }
    const x = ((event.clientX - offsetX) / box.width) * 100
    const y = ((event.clientY - offsetY) / box.height) * 100
    setPoint(x, y)
  }

  return (
    <div className="admin-field">
      <span>{label}</span>
      {help ? <small>{help}</small> : null}
      {value ? (
        <div className={`admin-photo-stage ${preview}`}>
          <button className="admin-preview-button" type="button" onClick={handlePreviewClick}>
            <span className="admin-full-frame">
              <img ref={photoRef} className="admin-full-preview" src={value} alt="" />
              {onPositionChange ? <span className="admin-focus-dot" style={focusStyle} aria-hidden="true" /> : null}
            </span>
            {onPositionChange ? <span className="admin-preview-hint">Click the full photo to choose the visible area</span> : null}
          </button>
          <div className="admin-actual-previews">
            <p className="admin-preview-label">How it looks on the website</p>
            {preview === 'profile' || preview === 'community' ? (
              <div className={preview === 'community' ? 'admin-actual-row community' : 'admin-actual-row'}>
                <figure>
                  <img src={value} alt="" style={{ objectPosition: position || DEFAULT_IMAGE_POSITION }} />
                  <figcaption>{preview === 'community' ? 'Community card' : 'Profile card'}</figcaption>
                </figure>
                <figure>
                  <img className="modal" src={value} alt="" style={{ objectPosition: position || DEFAULT_IMAGE_POSITION }} />
                  <figcaption>{preview === 'community' ? 'Community window' : 'Profile window'}</figcaption>
                </figure>
              </div>
            ) : (
              <figure className={`admin-actual-${preview}`}>
                <img src={value} alt="" style={{ objectPosition: position || DEFAULT_IMAGE_POSITION }} />
                <figcaption>{preview === 'banner' ? 'Page banner' : 'Page photo'}</figcaption>
              </figure>
            )}
          </div>
        </div>
      ) : (
        <p className="admin-empty-photo">No photo selected yet.</p>
      )}
      <input
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Photo address, such as /media/photo.jpg"
      />
      <div className="admin-photo-actions">
        <button className="admin-upload" type="button" onClick={() => setPickerOpen(true)}>
          Choose from library
        </button>
        <label className="admin-upload">
          {value ? 'Replace photo' : 'Upload photo'}
          <input type="file" accept="image/*" onChange={handleFile} />
        </label>
        {value ? (
          <button className="admin-text-button" type="button" onClick={removePhoto}>
            Remove photo
          </button>
        ) : null}
      </div>
      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(url) => {
          onChange(url)
          setPickerOpen(false)
        }}
      />
      {onPositionChange ? (
        <div className="admin-position">
          <label>
            Move left or right
            <input type="range" min="0" max="100" value={point.x} onChange={(event) => setPoint(event.target.value, point.y)} />
          </label>
          <label>
            Move up or down
            <input type="range" min="0" max="100" value={point.y} onChange={(event) => setPoint(point.x, event.target.value)} />
          </label>
          <div className="admin-position-presets">
            <button type="button" onClick={() => setPoint(50, 0)}>
              Top
            </button>
            <button type="button" onClick={() => setPoint(50, 50)}>
              Center
            </button>
            <button type="button" onClick={() => setPoint(50, 100)}>
              Bottom
            </button>
          </div>
        </div>
      ) : null}
      {error ? <small className="admin-error">{error}</small> : null}
    </div>
  )
}

function ObjectFields({ data, onChange, images = [], areas = [], omit = [] }) {
  return (
    <div className="admin-grid">
      {Object.entries(data).map(([key, value]) => {
        if (typeof value !== 'string' && typeof value !== 'number') return null
        if (key === 'id' || key.endsWith('Position') || omit.includes(key)) return null
        const label = friendlyLabel(key)
        const help = HELP[key]
        const isLogo = key.toLowerCase().includes('logo')
        if (images.includes(key) || key.toLowerCase().includes('image') || isLogo || key === 'hero' || key === 'photo') {
          const positionKey = `${key}Position`
          return (
            <ImageField
              key={key}
              label={label}
              help={help}
              value={value}
              preview={previewKind(key)}
              position={isLogo ? undefined : data[positionKey] || DEFAULT_IMAGE_POSITION}
              keepPng={isLogo}
              onChange={(next) => onChange({ ...data, [key]: next })}
              onPositionChange={isLogo ? undefined : (next) => onChange({ ...data, [positionKey]: next })}
            />
          )
        }
        if (typeof value === 'number' || key === 'intervalSeconds' || key === 'heroIntervalSeconds') {
          return (
            <Field
              key={key}
              label={label}
              help={help}
              inputMode="numeric"
              value={value}
              onChange={(next) => onChange({ ...data, [key]: next })}
            />
          )
        }
        if (areas.includes(key) || AREA_KEYS.has(key)) {
          return <Area key={key} label={label} help={help} value={value} onChange={(next) => onChange({ ...data, [key]: next })} />
        }
        return <Field key={key} label={label} help={help} value={value} onChange={(next) => onChange({ ...data, [key]: next })} />
      })}
    </div>
  )
}

function ListEditor({ items, onChange, blank, titleKey = 'title', addLabel = 'Add another', collapsible = false, query = '', onlyIndex = null, hideAdd = false, onRemoved, labels = {}, imagePreview }) {
  const [openIndex, setOpenIndex] = useState(collapsible ? -1 : 0)
  const needle = query.trim().toLowerCase()

  function update(index, nextItem) {
    onChange(items.map((item, itemIndex) => (itemIndex === index ? nextItem : item)))
  }

  function remove(index) {
    const name = items[index]?.[titleKey] || items[index]?.name || items[index]?.year || items[index]?.value || `item ${index + 1}`
    if (!window.confirm(`Delete ${name}?`)) return
    onChange(items.filter((_, itemIndex) => itemIndex !== index))
    if (openIndex === index) setOpenIndex(-1)
    onRemoved?.(index)
  }

  return (
    <div className="admin-list">
      {items.map((item, index) => {
        if (onlyIndex != null && index !== onlyIndex) return null
        const heading = item[titleKey] || item.name || item.year || item.value || `Item ${index + 1}`
        const haystack = `${item.name || ''} ${item.role || ''} ${item.title || ''} ${item.alt || ''}`.toLowerCase()
        if (needle && !haystack.includes(needle)) return null
        const open = onlyIndex != null || !collapsible || openIndex === index
        return (
          <article className="admin-card" key={`item-${index}`}>
            <div className="admin-card-head">
              <strong>{heading}</strong>
              <div className="admin-card-actions">
                {collapsible && onlyIndex == null ? (
                  <button type="button" onClick={() => setOpenIndex(open ? -1 : index)}>
                    {open ? 'Hide details' : 'Edit details'}
                  </button>
                ) : null}
                <button type="button" onClick={() => remove(index)}>
                  Delete
                </button>
              </div>
            </div>
            {open
              ? orderedEntries(item).map(([key, value]) => {
                  if (Array.isArray(value)) {
                    if (key === 'body') {
                      return (
                        <Area
                          key={key}
                          label="Story paragraphs"
                          help="Leave a blank line between paragraphs."
                          value={value.join('\n\n')}
                          onChange={(next) => update(index, { ...item, body: next.split(/\n\s*\n/).filter(Boolean) })}
                        />
                      )
                    }
                    if (key === 'blocks') {
                      return (
                        <div key={key} className="admin-nested">
                          <h4>Program sections</h4>
                          <ListEditor
                            items={value}
                            blank={{ title: 'New section', text: '', image: '', imagePosition: '50% 50%' }}
                            addLabel="Add a section"
                            collapsible
                            onChange={(blocks) => update(index, { ...item, blocks })}
                          />
                        </div>
                      )
                    }
                    return null
                  }
                  if (key === 'id' || key.endsWith('Position')) return null
                  const label = labels[key] || friendlyLabel(key)
                  const help = HELP[key]
                  if (key === 'image' || key === 'hero' || key === 'photo') {
                    const positionKey = `${key}Position`
                    return (
                      <ImageField
                        key={key}
                        label={label}
                        help={help}
                        value={value}
                        preview={imagePreview || previewKind(key)}
                        position={item[positionKey] || DEFAULT_IMAGE_POSITION}
                        onChange={(next) => update(index, { ...item, [key]: next })}
                        onPositionChange={(next) => update(index, { ...item, [positionKey]: next })}
                      />
                    )
                  }
                  if (typeof value === 'string' && AREA_KEYS.has(key)) {
                    return <Area key={key} label={label} help={help} value={value} onChange={(next) => update(index, { ...item, [key]: next })} />
                  }
                  return (
                    <Field
                      key={key}
                      label={label}
                      help={help}
                      inputMode={key === 'value' || key === 'year' ? 'text' : undefined}
                      value={value ?? ''}
                      onChange={(next) => update(index, { ...item, [key]: next })}
                    />
                  )
                })
              : null}
          </article>
        )
      })}
      {hideAdd || onlyIndex != null ? null : (
        <button
          type="button"
          className="btn"
          onClick={() => {
            onChange([...items, { ...blank }])
            if (collapsible) setOpenIndex(items.length)
          }}
        >
          {addLabel}
        </button>
      )}
    </div>
  )
}

function collectPhotoUrls(value, urls = new Set()) {
  if (typeof value === 'string') {
    if (value.startsWith('/media/') || value.startsWith('data:image/') || /^https?:\/\//.test(value)) urls.add(value)
    return urls
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectPhotoUrls(item, urls))
    return urls
  }
  if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectPhotoUrls(item, urls))
  }
  return urls
}

function PhotoLibrary({ site }) {
  const { library, uploadFiles, removeItem } = useMedia()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [selected, setSelected] = useState([])
  const usedUrls = useMemo(() => {
    const urls = collectPhotoUrls(site)
    urls.add('/media/mark.png')
    return urls
  }, [site])
  const unusedIds = library.filter((item) => !usedUrls.has(item.url)).map((item) => item.id)

  async function handleUpload(event) {
    const files = [...(event.target.files || [])]
    event.target.value = ''
    if (!files.length) return
    setBusy(true)
    try {
      await uploadFiles(files)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function toggleSelected(id) {
    setSelected((current) => (current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id]))
  }

  async function deleteSelected() {
    const items = library.filter((item) => selected.includes(item.id))
    if (!items.length) return
    const used = items.filter((item) => usedUrls.has(item.url))
    const message = used.length
      ? `Delete ${items.length} selected photo${items.length === 1 ? '' : 's'}? ${used.length} ${used.length === 1 ? 'is' : 'are'} still used on the website.`
      : `Delete ${items.length} selected photo${items.length === 1 ? '' : 's'} that ${items.length === 1 ? 'is' : 'are'} not needed?`
    if (!window.confirm(message)) return
    setBusy(true)
    try {
      for (const item of items) await removeItem(item)
      setSelected([])
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-library">
      <p className="note">Upload many photos here, then choose any of them when you edit a page, profile, or banner. Tick the box on photos you do not need, then delete them.</p>
      <label className="admin-upload">
        {busy ? 'Working…' : 'Upload photos'}
        <input type="file" accept="image/*" multiple onChange={handleUpload} disabled={busy} />
      </label>
      <div className="admin-crud">
        <button className="btn" type="button" onClick={() => setSelected(unusedIds)} disabled={!unusedIds.length}>
          Select unused photos
        </button>
        <button className="btn" type="button" onClick={deleteSelected} disabled={!selected.length || busy}>
          Delete selected
        </button>
        <button className="btn" type="button" onClick={() => setSelected([])} disabled={!selected.length}>
          Clear selection
        </button>
      </div>
      {error ? <small className="admin-error">{error}</small> : null}
      <div className="media-grid">
        {library.map((item) => {
          const checked = selected.includes(item.id)
          const unused = !usedUrls.has(item.url)
          return (
            <article
              className={`media-tile${checked ? ' selected' : ''}`}
              key={item.id}
              onClick={() => toggleSelected(item.id)}
            >
              <label className="media-check" onClick={(event) => event.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSelected(item.id)}
                />
                <span>{unused ? 'Not used' : 'In use'}</span>
              </label>
              <img src={item.url} alt="" />
              <span>{item.name}</span>
              <small>{item.seed ? 'Site photo' : 'Uploaded photo'}</small>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function getChoices(tab, draft) {
  if (tab === 'photos') {
    return [{ id: 'library', label: 'Photo library' }]
  }
  if (tab === 'theme') {
    return [
      { id: 'colors', label: 'Site colors' },
      { id: 'timing', label: 'Seconds between background photos' },
      ...listChoices('photo', draft.background?.photos, 'alt', 'Add a background photo', 'Background photos'),
    ]
  }
  if (tab === 'chrome') {
    return CHROME_GROUPS.map(([id, label]) => ({ id, label }))
  }
  if (tab === 'org') {
    return [
      { id: 'details', label: 'Organization details' },
      { id: 'logos', label: 'Logos' },
      ...listChoices('social', draft.org?.socials, 'label', 'Add a social link', 'Social links'),
      { id: 'footer', label: 'Footer' },
    ]
  }
  if (tab === 'home') {
    return [
      { id: 'page', label: 'Home page text' },
      { id: 'timing', label: 'Seconds between home photos' },
      ...listChoices('banner', draft.home?.heroPhotos, 'alt', 'Add a home banner photo', 'Banner photos'),
      { id: 'stats', label: 'All impact numbers', group: 'Impact numbers' },
      ...listChoices('stat', draft.stats, 'value', 'Add a number', 'Impact numbers'),
      ...listChoices('distinctive', draft.distinctives, 'title', 'Add a distinctive', 'Distinctives'),
      { id: 'years', label: 'All history years', group: 'History' },
      ...listChoices('history', draft.history, 'year', 'Add a history year', 'History'),
    ]
  }
  if (tab === 'about') {
    return [
      { id: 'page', label: 'About page text' },
      { id: 'figures', label: 'All poverty figures', group: 'Poverty figures' },
      ...listChoices('poverty', draft.poverty, 'value', 'Add a poverty figure', 'Poverty figures'),
    ]
  }
  if (tab === 'programs') {
    return [
      { id: 'page', label: 'Programs page text' },
      ...listChoices('program', draft.programs, 'title', 'Add a program', 'Program pages'),
    ]
  }
  if (tab === 'communities') {
    return [
      { id: 'page', label: 'Community page text' },
      ...listChoices('community', draft.communities, 'name', 'Add a community', 'Communities'),
    ]
  }
  if (tab === 'missionaries') {
    const choices = [{ id: 'person:add', label: 'Add a person' }]
    for (const [key, label] of TEAM_GROUPS) {
      choices.push(...listChoices(key, draft[key], 'name', `Add to ${label}`, label))
    }
    ;(draft.departments || []).forEach((department, index) => {
      const label = department.title || `Department ${index + 1}`
      choices.push(...listChoices(`dept${index}`, department.people, 'name', `Add to ${label}`, label))
    })
    return choices
  }
  if (tab === 'teams') {
    return [
      { id: 'page', label: 'Teams page text' },
      ...TEAM_GROUPS.map(([key, label]) => ({
        id: `group:${key}`,
        label,
        group: 'Groups',
      })),
      ...(draft.departments || []).map((department, index) => ({
        id: `department:${index}`,
        label: department.title || `Department ${index + 1}`,
        group: 'Departments',
      })),
      { id: 'department:add', label: 'Add a department', group: 'Departments' },
    ]
  }
  if (tab === 'partner') {
    return [
      { id: 'page', label: 'Partner page text' },
      ...listChoices('gift', draft.partner?.gifts, 'title', 'Add a gift option', 'Gift options'),
    ]
  }
  if (tab === 'donate') {
    return [
      { id: 'page', label: 'Donate page text' },
      { id: 'bank', label: 'Bank account' },
    ]
  }
  if (tab === 'contact') {
    return [{ id: 'page', label: 'Contact page text' }]
  }
  if (tab === 'stories') {
    return listChoices('story', draft.stories, 'title', 'Add a story', 'Stories')
  }
  return [{ id: 'page', label: 'Page text' }]
}

function AddPanel({ label, onAdd }) {
  return (
    <button className="btn" type="button" onClick={onAdd}>
      {label}
    </button>
  )
}

function groupList(draft) {
  return [
    ...TEAM_GROUPS.map(([key, label]) => ({ key, label, people: draft[key] || [] })),
    ...(draft.departments || []).map((department, index) => ({
      key: `dept${index}`,
      label: department.title || `Department ${index + 1}`,
      people: department.people || [],
    })),
  ]
}

function readGroupPeople(draft, key) {
  if (/^dept\d+$/.test(key)) return draft.departments?.[Number(key.slice(4))]?.people || []
  return draft[key] || []
}

function writeGroupPeople(draft, key, people) {
  if (/^dept\d+$/.test(key)) {
    const index = Number(key.slice(4))
    return {
      ...draft,
      departments: (draft.departments || []).map((department, departmentIndex) =>
        departmentIndex === index ? { ...department, people } : department,
      ),
    }
  }
  return { ...draft, [key]: people }
}

function personKey(person) {
  return person?.id || `${person?.name || ''}|${person?.photo || ''}`
}

function uniquePeople(draft) {
  const seen = new Set()
  const people = []
  for (const group of groupList(draft)) {
    for (const person of group.people) {
      const key = personKey(person)
      if (!person?.name && !person?.id) continue
      if (seen.has(key)) continue
      seen.add(key)
      people.push(person)
    }
  }
  return people
}

function groupsForPerson(draft, person) {
  const key = personKey(person)
  return groupList(draft).filter((group) => group.people.some((item) => personKey(item) === key))
}

function addPersonToGroup(draft, groupKey, person) {
  const people = readGroupPeople(draft, groupKey)
  if (people.some((item) => personKey(item) === personKey(person))) return draft
  return writeGroupPeople(draft, groupKey, [...people, { ...person }])
}

function removePersonFromGroup(draft, groupKey, person) {
  const key = personKey(person)
  return writeGroupPeople(
    draft,
    groupKey,
    readGroupPeople(draft, groupKey).filter((item) => personKey(item) !== key),
  )
}

function confirmRemoveFromGroup(person, groupLabel) {
  return window.confirm(`Delete ${person?.name || 'this person'} from ${groupLabel}?`)
}

function syncPerson(draft, person) {
  const key = personKey(person)
  let next = draft
  for (const group of groupList(draft)) {
    if (!group.people.some((item) => personKey(item) === key)) continue
    next = writeGroupPeople(
      next,
      group.key,
      readGroupPeople(next, group.key).map((item) => (personKey(item) === key ? { ...item, ...person } : item)),
    )
  }
  return next
}

function PersonAddPanel({ draft, defaultGroup = '', onAdd }) {
  const groups = groupList(draft)
  const people = uniquePeople(draft)
  const [groupKey, setGroupKey] = useState(defaultGroup || groups[0]?.key || '')
  const [who, setWho] = useState('new')
  const selectedGroup = groups.some((group) => group.key === groupKey) ? groupKey : groups[0]?.key || ''
  const existing = people.find((person) => personKey(person) === who)
  const alreadyInGroup = existing
    ? readGroupPeople(draft, selectedGroup).some((person) => personKey(person) === personKey(existing))
    : false

  return (
    <div className="admin-card">
      <strong>Add a person</strong>
      <p className="note">Choose who to add, then choose the group or department. A person can belong to more than one department.</p>
      <label className="admin-field">
        <span>Who to add</span>
        <select value={who} onChange={(event) => setWho(event.target.value)}>
          <option value="new">New person</option>
          {people.map((person) => (
            <option key={personKey(person)} value={personKey(person)}>
              {person.name || 'Untitled'}
              {groupsForPerson(draft, person).length
                ? ` — ${groupsForPerson(draft, person).map((group) => group.label).join(', ')}`
                : ''}
            </option>
          ))}
        </select>
      </label>
      <label className="admin-field">
        <span>Add to</span>
        <select value={selectedGroup} onChange={(event) => setGroupKey(event.target.value)}>
          {groups.map((group) => (
            <option key={group.key} value={group.key}>
              {group.label}
            </option>
          ))}
        </select>
      </label>
      {alreadyInGroup ? <p className="note">This person is already in that group.</p> : null}
      <button
        className="btn"
        type="button"
        disabled={!selectedGroup || alreadyInGroup}
        onClick={() => {
          const person = existing
            ? { ...existing }
            : { ...PERSON_BLANK, id: `person-${Date.now()}` }
          onAdd(selectedGroup, person)
        }}
      >
        Add a person
      </button>
    </div>
  )
}

function GroupPeopleList({ people, groupLabel, onDelete }) {
  if (!people.length) return <p className="note">No people in {groupLabel} yet.</p>
  return (
    <div className="admin-people-list">
      {people.map((person, index) => (
        <div className="admin-person-row" key={personKey(person) || `${person.name}-${index}`}>
          <span>
            <strong>{person.name || 'Untitled'}</strong>
            {person.role ? <small>{person.role}</small> : null}
          </span>
          <button type="button" onClick={() => onDelete(person, index)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  )
}

function PersonGroupsPanel({ draft, person, onAddToGroup, onRemoveFromGroup }) {
  const current = groupsForPerson(draft, person)
  const available = groupList(draft).filter((group) => !current.some((item) => item.key === group.key))
  const [groupKey, setGroupKey] = useState(available[0]?.key || '')
  const selectedGroup = available.some((group) => group.key === groupKey) ? groupKey : available[0]?.key || ''

  return (
    <div className="admin-card">
      <strong>Groups and departments</strong>
      <p className="note">
        {current.length
          ? 'Delete removes this person from that group only. The profile stays in any other group.'
          : 'This person is not in a group yet.'}
      </p>
      {current.length ? (
        <div className="admin-people-list">
          {current.map((group) => (
            <div className="admin-person-row" key={group.key}>
              <span>
                <strong>{group.label}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!confirmRemoveFromGroup(person, group.label)) return
                  onRemoveFromGroup(group.key)
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {available.length ? (
        <>
          <label className="admin-field">
            <span>Also add to another group</span>
            <select value={selectedGroup} onChange={(event) => setGroupKey(event.target.value)}>
              {available.map((group) => (
                <option key={group.key} value={group.key}>
                  {group.label}
                </option>
              ))}
            </select>
          </label>
          <button className="btn" type="button" onClick={() => onAddToGroup(selectedGroup)}>
            Add to this group
          </button>
        </>
      ) : (
        <p className="note">This person is already in every group.</p>
      )}
    </div>
  )
}

function DepartmentEditor({ department, onChange, onDelete, onDeletePerson, onAddPerson }) {
  if (!department) return null
  const title = department.title || 'New department'
  return (
    <div className="admin-card">
      <div className="admin-card-head">
        <strong>{title}</strong>
        <button type="button" onClick={onDelete}>
          Delete department
        </button>
      </div>
      <Field
        label="Department title"
        value={department.title || ''}
        onChange={(nextTitle) => onChange({ ...department, title: nextTitle })}
      />
      <p className="note">Delete removes a person from this department. Open Missionaries to edit the profile.</p>
      <GroupPeopleList people={department.people || []} groupLabel={title} onDelete={onDeletePerson} />
      {onAddPerson}
    </div>
  )
}

function TeamGroupEditor({ title, people, onDeletePerson, onAddPerson }) {
  return (
    <div className="admin-card">
      <strong>{title}</strong>
      <p className="note">Delete removes a person from {title}. Open Missionaries to edit the profile.</p>
      <GroupPeopleList people={people} groupLabel={title} onDelete={onDeletePerson} />
      {onAddPerson}
    </div>
  )
}

function CrudBar({ adds = [], addLabel, onAdd, resetLabel, onReset }) {
  const actions = adds.length ? adds : onAdd ? [{ label: addLabel, onAdd }] : []
  if (!actions.length && !onReset) return null
  return (
    <div className="admin-crud">
      {actions.map((action) => (
        <button className="btn" key={action.label} type="button" onClick={action.onAdd}>
          {action.label}
        </button>
      ))}
      {onReset ? (
        <button className="btn" type="button" onClick={onReset}>
          {resetLabel}
        </button>
      ) : null}
    </div>
  )
}

export default function Admin() {
  const { site, saveSite, publishSite, resetSite } = useSite()
  const [signedIn, setSignedIn] = useState(readSession)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('photos')
  const [choice, setChoice] = useState('library')
  const [draft, setDraftState] = useState(site)
  const [notice, setNotice] = useState('')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const draftRef = useRef(draft)
  const tabRef = useRef(tab)
  const choiceRef = useRef(choice)
  const pastRef = useRef([])
  const futureRef = useRef([])
  const lastPushAt = useRef(0)
  const undoRef = useRef(() => {})
  const redoRef = useRef(() => {})

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(site), [draft, site])

  function syncHistoryButtons() {
    setCanUndo(pastRef.current.length > 0)
    setCanRedo(futureRef.current.length > 0)
  }

  function clearHistory() {
    pastRef.current = []
    futureRef.current = []
    lastPushAt.current = 0
    syncHistoryButtons()
  }

  function remember(currentDraft) {
    const now = Date.now()
    if (now - lastPushAt.current > COALESCE_MS) {
      pastRef.current.push({
        draft: currentDraft,
        tab: tabRef.current,
        choice: choiceRef.current,
      })
      if (pastRef.current.length > HISTORY_LIMIT) pastRef.current.shift()
    }
    futureRef.current = []
    lastPushAt.current = now
    syncHistoryButtons()
  }

  function setDraft(next) {
    const current = draftRef.current
    const resolved = typeof next === 'function' ? next(current) : next
    if (JSON.stringify(resolved) === JSON.stringify(current)) return
    remember(current)
    draftRef.current = resolved
    setDraftState(resolved)
  }

  function applyHistory(entry) {
    draftRef.current = entry.draft
    setDraftState(entry.draft)
    setTab(entry.tab)
    setChoice(entry.choice)
    lastPushAt.current = 0
    syncHistoryButtons()
  }

  function undo() {
    const previous = pastRef.current.pop()
    if (!previous) return
    futureRef.current.push({
      draft: draftRef.current,
      tab: tabRef.current,
      choice: choiceRef.current,
    })
    applyHistory(previous)
    setNotice('The last change was undone. Press Ctrl+Y to redo it.')
  }

  function redo() {
    const next = futureRef.current.pop()
    if (!next) return
    pastRef.current.push({
      draft: draftRef.current,
      tab: tabRef.current,
      choice: choiceRef.current,
    })
    applyHistory(next)
    setNotice('The change was restored.')
  }

  useEffect(() => {
    draftRef.current = draft
    tabRef.current = tab
    choiceRef.current = choice
    undoRef.current = undo
    redoRef.current = redo
  })

  useEffect(() => {
    function onLeave(event) {
      if (!dirty) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onLeave)
    return () => window.removeEventListener('beforeunload', onLeave)
  }, [dirty])

  useEffect(() => {
    if (!signedIn) return undefined
    function onKey(event) {
      if (!(event.ctrlKey || event.metaKey)) return
      const key = event.key.toLowerCase()
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault()
        undoRef.current()
        return
      }
      if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault()
        redoRef.current()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [signedIn])

  async function signIn(event) {
    event.preventDefault()
    if (username.trim().toLowerCase() === 'admin' && password === 'Admin123') {
      if (firebaseReady) {
        const remote = await signInAdmin(password)
        if (!remote.ok && !remote.message.includes('not turned on')) {
          setError(remote.message)
          return
        }
        if (!remote.ok) setNotice(remote.message)
      }
      sessionStorage.setItem(SESSION_KEY, '1')
      setSignedIn(true)
      draftRef.current = site
      setDraftState(site)
      clearHistory()
      setError('')
      return
    }
    setError('The username or password is incorrect. Please try again.')
  }

  async function signOut() {
    if (dirty && !window.confirm('You have unsaved changes. Sign out anyway?')) return
    sessionStorage.removeItem(SESSION_KEY)
    await signOutAdmin()
    setSignedIn(false)
  }

  async function save() {
    try {
      await saveSite(draft)
      setNotice('Your changes are saved in this browser. Click Publish when the website is ready.')
    } catch {
      setNotice('The browser could not save these changes. Try a smaller photo, then save again.')
    }
  }

  async function publish() {
    if (!window.confirm('Publish these changes to the website?')) return
    try {
      await saveSite(draft)
      if (firebaseReady && !adminIsSignedIn()) {
        setNotice('Firebase Authentication is not turned on yet. Open the Firebase console, click Authentication, then Get started and enable Email/Password.')
        return
      }
      const result = await publishSite(draft)
      if (result.remote) {
        await publishMediaLibrary()
        if (result.site) setDraft(result.site)
        setNotice('The website is published. Visitors will see these changes.')
        return
      }
      setNotice('Firebase is not connected yet, so the changes were saved in this browser only.')
    } catch (error) {
      setNotice(error?.message || 'The website could not be published. Sign in again, then try Publish.')
    }
  }

  async function reset() {
    if (!window.confirm('Restore the original website content? Unsaved edits will be lost.')) return
    await resetSite()
    setDraft(seedSite)
    setNotice('The original content has been restored. Press Ctrl+Z to undo this.')
  }

  const choices = getChoices(tab, draft)
  const selected = choices.some((item) => item.id === choice) ? choice : choices[0]?.id || ''

  function addAndSelect(items, blank, prefix, apply) {
    apply([...(items || []), { ...blank }])
    setChoice(`${prefix}:${(items || []).length}`)
  }

  function resetIfConfirmed(message, apply) {
    if (!window.confirm(message)) return
    apply()
    setNotice('This section was reset. Click Save changes, then Publish when the website is ready.')
  }

  function crudActions() {
    const addBackgroundPhoto = {
      label: 'Add a background photo',
      onAdd: () =>
        addAndSelect(draft.background?.photos, { image: '', imagePosition: '50% 50%', alt: 'Background photo' }, 'photo', (photos) =>
          setDraft({ ...draft, background: { ...draft.background, photos } }),
        ),
    }

    if (tab === 'theme') {
      if (selected === 'colors') {
        return {
          adds: [addBackgroundPhoto],
          resetLabel: 'Reset colors to original',
          onReset: () =>
            resetIfConfirmed('Reset the site colors to the original colors?', () =>
              setDraft({ ...draft, theme: structuredClone(seedSite.theme) }),
            ),
        }
      }
      if (selected === 'timing') {
        return {
          adds: [addBackgroundPhoto],
          resetLabel: 'Reset photo timing',
          onReset: () =>
            resetIfConfirmed('Reset the background photo timing?', () =>
              setDraft({
                ...draft,
                background: { ...draft.background, intervalSeconds: seedSite.background.intervalSeconds },
              }),
            ),
        }
      }
      return { adds: [addBackgroundPhoto] }
    }

    if (tab === 'chrome') {
      const group = CHROME_GROUPS.find(([id]) => id === selected)
      return {
        resetLabel: 'Reset these labels',
        onReset: () =>
          resetIfConfirmed('Reset these page labels to the original text?', () => {
            const next = { ...draft.chrome }
            for (const key of group?.[2] || []) next[key] = seedSite.chrome[key]
            setDraft({ ...draft, chrome: next })
          }),
      }
    }

    if (tab === 'org') {
      const addSocial = {
        label: 'Add a social link',
        onAdd: () =>
          addAndSelect(draft.org.socials, { label: 'New link', href: '' }, 'social', (socials) =>
            setDraft({ ...draft, org: { ...draft.org, socials } }),
          ),
      }
      if (selected === 'details') {
        return {
          adds: [addSocial],
          resetLabel: 'Reset organization details',
          onReset: () =>
            resetIfConfirmed('Reset the organization details to the original text?', () =>
              setDraft({ ...draft, org: { ...draft.org, ...pickFields(seedSite.org, ORG_DETAIL_KEYS) } }),
            ),
        }
      }
      if (selected === 'logos') {
        return {
          adds: [addSocial],
          resetLabel: 'Reset logos',
          onReset: () =>
            resetIfConfirmed('Reset the logos to the original files?', () =>
              setDraft({ ...draft, org: { ...draft.org, ...pickFields(seedSite.org, ORG_LOGO_KEYS) } }),
            ),
        }
      }
      if (selected === 'footer') {
        return {
          adds: [addSocial],
          resetLabel: 'Reset footer',
          onReset: () =>
            resetIfConfirmed('Reset the footer to the original text?', () =>
              setDraft({ ...draft, footer: structuredClone(seedSite.footer) }),
            ),
        }
      }
      return { adds: [addSocial] }
    }

    if (tab === 'home') {
      const homeAdds = [
        {
          label: 'Add a home banner photo',
          onAdd: () =>
            addAndSelect(draft.home?.heroPhotos, { image: '', imagePosition: '50% 50%', alt: 'Home banner photo' }, 'banner', (heroPhotos) =>
              setDraft({
                ...draft,
                home: {
                  ...draft.home,
                  heroPhotos,
                  heroImage: heroPhotos[0]?.image || '',
                  heroAlt: heroPhotos[0]?.alt || '',
                  heroImagePosition: heroPhotos[0]?.imagePosition || '50% 50%',
                },
              }),
            ),
        },
        {
          label: 'Add a number',
          onAdd: () => addAndSelect(draft.stats, { value: '', label: '' }, 'stat', (stats) => setDraft({ ...draft, stats })),
        },
        {
          label: 'Add a distinctive',
          onAdd: () => addAndSelect(draft.distinctives, { title: '', text: '' }, 'distinctive', (distinctives) => setDraft({ ...draft, distinctives })),
        },
        {
          label: 'Add a history year',
          onAdd: () => addAndSelect(draft.history, { year: '', text: '' }, 'history', (history) => setDraft({ ...draft, history })),
        },
      ]
      if (selected === 'timing') {
        return {
          adds: homeAdds,
          resetLabel: 'Reset home photo timing',
          onReset: () =>
            resetIfConfirmed('Reset the home banner timing?', () =>
              setDraft({
                ...draft,
                home: { ...draft.home, heroIntervalSeconds: seedSite.home.heroIntervalSeconds },
              }),
            ),
        }
      }
      if (selected === 'page') {
        return {
          adds: homeAdds,
          resetLabel: 'Reset home page text',
          onReset: () =>
            resetIfConfirmed('Reset the home title, introduction, and section text?', () =>
              setDraft({
                ...draft,
                home: {
                  ...structuredClone(seedSite.home),
                  heroPhotos: draft.home.heroPhotos,
                  heroIntervalSeconds: draft.home.heroIntervalSeconds,
                  heroImage: draft.home.heroImage,
                  heroAlt: draft.home.heroAlt,
                  heroImagePosition: draft.home.heroImagePosition,
                },
              }),
            ),
        }
      }
      return { adds: homeAdds }
    }

    if (tab === 'about') {
      const addPoverty = {
        label: 'Add a poverty figure',
        onAdd: () => addAndSelect(draft.poverty, { value: '', label: '' }, 'poverty', (poverty) => setDraft({ ...draft, poverty })),
      }
      if (selected === 'page') {
        return {
          adds: [addPoverty],
          resetLabel: 'Reset About page',
          onReset: () =>
            resetIfConfirmed('Reset the About page text and photo?', () =>
              setDraft({ ...draft, about: structuredClone(seedSite.about) }),
            ),
        }
      }
      return { adds: [addPoverty] }
    }

    if (tab === 'programs') {
      const addProgram = {
        label: 'Add a program',
        onAdd: () =>
          addAndSelect(
            draft.programs,
            { slug: 'new-program', title: 'New program', kicker: 'Our Programs', summary: '', image: '', imagePosition: '50% 50%', hero: '', heroPosition: '50% 50%', intro: '', blocks: [] },
            'program',
            (programs) => setDraft({ ...draft, programs }),
          ),
      }
      if (selected === 'page') {
        return {
          adds: [addProgram],
          resetLabel: 'Reset Programs page',
          onReset: () =>
            resetIfConfirmed('Reset the Programs page text and photo?', () =>
              setDraft({ ...draft, programsPage: structuredClone(seedSite.programsPage) }),
            ),
        }
      }
      return { adds: [addProgram] }
    }

    if (tab === 'communities') {
      const addCommunity = {
        label: 'Add a community',
        onAdd: () =>
          addAndSelect(draft.communities, COMMUNITY_BLANK, 'community', (communities) =>
            setDraft({ ...draft, communities }),
          ),
      }
      if (selected === 'page') {
        return {
          adds: [addCommunity],
          resetLabel: 'Reset Community page',
          onReset: () =>
            resetIfConfirmed('Reset the Community page text and photo?', () =>
              setDraft({ ...draft, communitiesPage: structuredClone(seedSite.communitiesPage) }),
            ),
        }
      }
      return { adds: [addCommunity] }
    }

    if (tab === 'missionaries') {
      return {
        adds: [
          {
            label: 'Add a person',
            onAdd: () => setChoice('person:add'),
          },
          {
            label: 'Add a department',
            onAdd: () => {
              const departments = [...(draft.departments || []), { id: `dept-${Date.now()}`, title: 'New department', people: [] }]
              setDraft({ ...draft, departments })
              setChoice('person:add')
            },
          },
        ],
      }
    }

    if (tab === 'teams') {
      const addDepartment = {
        label: 'Add a department',
        onAdd: () =>
          addAndSelect(
            draft.departments,
            { id: `dept-${Date.now()}`, title: 'New department', people: [] },
            'department',
            (departments) => setDraft({ ...draft, departments }),
          ),
      }
      if (selected === 'page') {
        return {
          adds: [addDepartment],
          resetLabel: 'Reset Teams page',
          onReset: () =>
            resetIfConfirmed('Reset the Teams page text and banner?', () =>
              setDraft({ ...draft, teamsPage: structuredClone(seedSite.teamsPage) }),
            ),
        }
      }
      return { adds: [addDepartment] }
    }

    if (tab === 'partner') {
      const addGift = {
        label: 'Add a gift option',
        onAdd: () =>
          addAndSelect(draft.partner.gifts, { title: '', text: '' }, 'gift', (gifts) =>
            setDraft({ ...draft, partner: { ...draft.partner, gifts } }),
          ),
      }
      if (selected === 'page') {
        return {
          adds: [addGift],
          resetLabel: 'Reset Partner page',
          onReset: () =>
            resetIfConfirmed('Reset the Partner page text and photo?', () =>
              setDraft({
                ...draft,
                partner: { ...structuredClone(seedSite.partner), gifts: draft.partner.gifts },
              }),
            ),
        }
      }
      return { adds: [addGift] }
    }

    if (tab === 'donate') {
      if (selected === 'bank') {
        return {
          resetLabel: 'Reset bank account',
          onReset: () =>
            resetIfConfirmed('Reset the bank account details?', () => setDraft({ ...draft, bank: structuredClone(seedSite.bank) })),
        }
      }
      return {
        resetLabel: 'Reset Donate page',
        onReset: () =>
          resetIfConfirmed('Reset the Donate page text and photo?', () =>
            setDraft({ ...draft, donate: structuredClone(seedSite.donate) }),
          ),
      }
    }

    if (tab === 'contact') {
      return {
        resetLabel: 'Reset Contact page',
        onReset: () =>
          resetIfConfirmed('Reset the Contact page text?', () => setDraft({ ...draft, contact: structuredClone(seedSite.contact) })),
      }
    }

    if (tab === 'stories') {
      return {
        adds: [
          {
            label: 'Add a story',
            onAdd: () =>
              addAndSelect(
                draft.stories,
                { slug: 'new-story', title: 'New story', image: '', imagePosition: '50% 50%', excerpt: '', body: [''] },
                'story',
                (stories) => setDraft({ ...draft, stories }),
              ),
          },
        ],
      }
    }

    return {}
  }

  const crud = crudActions()

  if (!signedIn) {
    return (
      <main className="admin-login">
        <form className="admin-card" onSubmit={signIn}>
          <p className="kicker">CWTP Admin</p>
          <h1>Sign in to edit the website</h1>
          <p className="note">
            Use this page to upload photos, update team profiles, and edit every public page.
            {firebaseReady ? ' Save keeps a draft. Publish sends the ready website to Firebase.' : ' Changes save in this browser until Firebase is connected.'}
          </p>
          <Field label="Username" value={username} onChange={setUsername} />
          <Field label="Password" value={password} onChange={setPassword} type={showPassword ? 'text' : 'password'} />
          <label className="admin-check">
            <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
            Show password
          </label>
          {error ? <p className="admin-error">{error}</p> : null}
          <button className="btn btn-give" type="submit">
            Sign in
          </button>
          <Link to="/">Return to the website</Link>
        </form>
      </main>
    )
  }

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <p className="kicker">CWTP Admin</p>
        <h1>Edit the website</h1>
        <p className="admin-side-note">Choose a section, add or edit an item, upload photos, then click Save. Press Ctrl+Z to undo.</p>
        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={tab === id ? 'active' : ''}
              onClick={() => {
                setTab(id)
                setChoice(getChoices(id, draft)[0]?.id || '')
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <Link to="/">View site</Link>
        <button type="button" onClick={signOut}>
          Sign out
        </button>
      </aside>
      <main className="admin-main">
        <div className="admin-toolbar">
          <p>{dirty ? 'You have unsaved changes.' : 'All changes are saved.'}</p>
          <div>
            <button className="btn" type="button" onClick={undo} disabled={!canUndo}>
              Undo
            </button>
            <button className="btn" type="button" onClick={redo} disabled={!canRedo}>
              Redo
            </button>
            <button className="btn" type="button" onClick={reset}>
              Restore original
            </button>
            <button className="btn" type="button" onClick={save}>
              Save changes
            </button>
            <button className="btn btn-give" type="button" onClick={publish}>
              Publish
            </button>
          </div>
        </div>
        {notice ? <p className="note">{notice}</p> : null}

        <section>
          <AdminSelect
            label="Choose what to edit"
            help="Open an item to read or update it. Use Add to create a new item, and Delete to remove it."
            value={selected}
            onChange={setChoice}
            choices={choices}
          />
          <CrudBar adds={crud.adds} addLabel={crud.addLabel} onAdd={crud.onAdd} resetLabel={crud.resetLabel} onReset={crud.onReset} />

          {tab === 'photos' ? (
            <>
              <h2>Photo library</h2>
              <PhotoLibrary site={draft} />
            </>
          ) : null}

          {tab === 'theme' ? (
            <>
              <h2>Colors and background photos</h2>
              {selected === 'colors' ? (
                <div className="admin-grid admin-colors">
                  {Object.entries(draft.theme)
                    .filter(([, value]) => typeof value === 'string')
                    .map(([key, value]) => (
                      <label className="admin-field admin-color" key={key}>
                        <span>{friendlyLabel(key)}</span>
                        <div>
                          <input
                            type="color"
                            value={value}
                            onChange={(event) => setDraft({ ...draft, theme: { ...draft.theme, [key]: event.target.value } })}
                          />
                          <code>{value}</code>
                        </div>
                      </label>
                    ))}
                </div>
              ) : null}
              {selected === 'timing' ? (
                <Field
                  label="Seconds between photos"
                  help={HELP.intervalSeconds}
                  inputMode="numeric"
                  value={draft.background?.intervalSeconds ?? 60}
                  onChange={(intervalSeconds) =>
                    setDraft({
                      ...draft,
                      background: { ...draft.background, intervalSeconds },
                    })
                  }
                />
              ) : null}
              {selected === 'photo:add' ? (
                <AddPanel
                  label="Add a background photo"
                  onAdd={() =>
                    addAndSelect(draft.background?.photos, { image: '', imagePosition: '50% 50%', alt: 'Background photo' }, 'photo', (photos) =>
                      setDraft({ ...draft, background: { ...draft.background, photos } }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'photo')?.index != null ? (
                <ListEditor
                  items={draft.background?.photos || []}
                  titleKey="alt"
                  imagePreview="banner"
                  blank={{ image: '', imagePosition: '50% 50%', alt: 'Background photo' }}
                  onlyIndex={parseListChoice(selected, 'photo').index}
                  onRemoved={() => setChoice('photo:add')}
                  onChange={(photos) => setDraft({ ...draft, background: { ...draft.background, photos } })}
                />
              ) : null}
            </>
          ) : null}

          {tab === 'chrome' ? (
            <>
              <h2>Page labels</h2>
              <ObjectFields
                data={pickFields(draft.chrome, CHROME_GROUPS.find(([id]) => id === selected)?.[2] || [])}
                onChange={(next) => setDraft({ ...draft, chrome: { ...draft.chrome, ...next } })}
                areas={['siteDescription', 'contactFallback']}
              />
            </>
          ) : null}

          {tab === 'org' ? (
            <>
              <h2>Organization</h2>
              {selected === 'details' ? (
                <ObjectFields
                  data={pickFields(draft.org, ORG_DETAIL_KEYS)}
                  onChange={(next) => setDraft({ ...draft, org: { ...draft.org, ...next } })}
                  areas={['intro', 'address']}
                />
              ) : null}
              {selected === 'logos' ? (
                <ObjectFields
                  data={pickFields(draft.org, ORG_LOGO_KEYS)}
                  onChange={(next) => setDraft({ ...draft, org: { ...draft.org, ...next } })}
                />
              ) : null}
              {selected === 'social:add' ? (
                <AddPanel
                  label="Add a social link"
                  onAdd={() =>
                    addAndSelect(draft.org.socials, { label: 'New link', href: '' }, 'social', (socials) =>
                      setDraft({ ...draft, org: { ...draft.org, socials } }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'social')?.index != null ? (
                <ListEditor
                  items={draft.org.socials}
                  titleKey="label"
                  blank={{ label: 'New link', href: '' }}
                  onlyIndex={parseListChoice(selected, 'social').index}
                  onRemoved={() => setChoice('social:add')}
                  onChange={(socials) => setDraft({ ...draft, org: { ...draft.org, socials } })}
                />
              ) : null}
              {selected === 'footer' ? (
                <ObjectFields data={draft.footer} onChange={(footer) => setDraft({ ...draft, footer })} />
              ) : null}
            </>
          ) : null}

          {tab === 'home' ? (
            <>
              <h2>Home page</h2>
              <p className="note">Edit the home title, introduction, and every section on this page. Program cards are edited in Programs. Stories are edited in Stories.</p>
              {selected === 'page' ? (
                <ObjectFields
                  data={draft.home}
                  omit={['heroImage', 'heroAlt', 'heroIntervalSeconds']}
                  areas={['lead', 'visionText', 'missionText', 'videoText']}
                  onChange={(home) => setDraft({ ...draft, home })}
                />
              ) : null}
              {selected === 'timing' ? (
                <Field
                  label="Seconds between home photos"
                  help={HELP.heroIntervalSeconds}
                  inputMode="numeric"
                  value={draft.home?.heroIntervalSeconds ?? 10}
                  onChange={(heroIntervalSeconds) =>
                    setDraft({
                      ...draft,
                      home: { ...draft.home, heroIntervalSeconds },
                    })
                  }
                />
              ) : null}
              {selected === 'banner:add' ? (
                <AddPanel
                  label="Add a home banner photo"
                  onAdd={() =>
                    addAndSelect(draft.home?.heroPhotos, { image: '', imagePosition: '50% 50%', alt: 'Home banner photo' }, 'banner', (heroPhotos) =>
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          heroPhotos,
                          heroImage: heroPhotos[0]?.image || '',
                          heroAlt: heroPhotos[0]?.alt || '',
                          heroImagePosition: heroPhotos[0]?.imagePosition || '50% 50%',
                        },
                      }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'banner')?.index != null ? (
                <ListEditor
                  items={draft.home?.heroPhotos || []}
                  titleKey="alt"
                  imagePreview="banner"
                  blank={{ image: '', imagePosition: '50% 50%', alt: 'Home banner photo' }}
                  onlyIndex={parseListChoice(selected, 'banner').index}
                  onRemoved={() => setChoice('banner:add')}
                  onChange={(heroPhotos) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        heroPhotos,
                        heroImage: heroPhotos[0]?.image || '',
                        heroAlt: heroPhotos[0]?.alt || '',
                        heroImagePosition: heroPhotos[0]?.imagePosition || '50% 50%',
                      },
                    })
                  }
                />
              ) : null}
              {selected === 'stats' || selected === 'stat:add' || parseListChoice(selected, 'stat') ? (
                <>
                  <p className="note">Edit every impact number here. Type the full figure and label without leaving the field.</p>
                  <ListEditor
                    items={draft.stats}
                    titleKey="value"
                    blank={{ value: '', label: '' }}
                    hideAdd
                    onChange={(stats) => setDraft({ ...draft, stats })}
                  />
                </>
              ) : null}
              {selected === 'distinctive:add' ? (
                <AddPanel
                  label="Add a distinctive"
                  onAdd={() => addAndSelect(draft.distinctives, { title: '', text: '' }, 'distinctive', (distinctives) => setDraft({ ...draft, distinctives }))}
                />
              ) : null}
              {parseListChoice(selected, 'distinctive')?.index != null ? (
                <ListEditor
                  items={draft.distinctives}
                  blank={{ title: '', text: '' }}
                  onlyIndex={parseListChoice(selected, 'distinctive').index}
                  onRemoved={() => setChoice('distinctive:add')}
                  onChange={(distinctives) => setDraft({ ...draft, distinctives })}
                />
              ) : null}
              {selected === 'years' || selected === 'history:add' || parseListChoice(selected, 'history') ? (
                <ListEditor
                  items={draft.history}
                  titleKey="year"
                  blank={{ year: '', text: '' }}
                  hideAdd
                  onChange={(history) => setDraft({ ...draft, history })}
                />
              ) : null}
            </>
          ) : null}

          {tab === 'about' ? (
            <>
              <h2>About page</h2>
              {selected === 'page' ? <ObjectFields data={draft.about} onChange={(about) => setDraft({ ...draft, about })} /> : null}
              {selected === 'figures' || selected === 'poverty:add' || parseListChoice(selected, 'poverty') ? (
                <ListEditor
                  items={draft.poverty}
                  titleKey="value"
                  blank={{ value: '', label: '' }}
                  hideAdd
                  onChange={(poverty) => setDraft({ ...draft, poverty })}
                />
              ) : null}
            </>
          ) : null}

          {tab === 'programs' ? (
            <>
              <h2>Programs</h2>
              {selected === 'page' ? (
                <ObjectFields data={draft.programsPage} onChange={(programsPage) => setDraft({ ...draft, programsPage })} />
              ) : null}
              {selected === 'program:add' ? (
                <AddPanel
                  label="Add a program"
                  onAdd={() =>
                    addAndSelect(
                      draft.programs,
                      { slug: 'new-program', title: 'New program', kicker: 'Our Programs', summary: '', image: '', imagePosition: '50% 50%', hero: '', heroPosition: '50% 50%', intro: '', blocks: [] },
                      'program',
                      (programs) => setDraft({ ...draft, programs }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'program')?.index != null ? (
                <ListEditor
                  items={draft.programs}
                  blank={{ slug: 'new-program', title: 'New program', kicker: 'Our Programs', summary: '', image: '', imagePosition: '50% 50%', hero: '', heroPosition: '50% 50%', intro: '', blocks: [] }}
                  onlyIndex={parseListChoice(selected, 'program').index}
                  onRemoved={() => setChoice('program:add')}
                  onChange={(programs) => setDraft({ ...draft, programs })}
                />
              ) : null}
            </>
          ) : null}

          {tab === 'communities' ? (
            <>
              <h2>Community</h2>
              <p className="note">Add a community, then edit its title and every profile detail. Choose Community page text to change the page title.</p>
              {selected === 'page' ? (
                <ObjectFields data={draft.communitiesPage} onChange={(communitiesPage) => setDraft({ ...draft, communitiesPage })} />
              ) : null}
              {selected === 'community:add' ? (
                <AddPanel
                  label="Add a community"
                  onAdd={() =>
                    addAndSelect(draft.communities, COMMUNITY_BLANK, 'community', (communities) =>
                      setDraft({ ...draft, communities }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'community')?.index != null ? (
                <ListEditor
                  items={draft.communities || []}
                  titleKey="name"
                  blank={COMMUNITY_BLANK}
                  labels={COMMUNITY_LABELS}
                  onlyIndex={parseListChoice(selected, 'community').index}
                  imagePreview="community"
                  onRemoved={() => setChoice('community:add')}
                  onChange={(communities) => setDraft({ ...draft, communities })}
                />
              ) : null}
            </>
          ) : null}

          {tab === 'missionaries' ? (
            <>
              <h2>Missionaries</h2>
              <p className="note">Choose a person, including the Board of Trustees, then edit every profile detail. Use Delete to remove that person from the group you opened. Use Add a person to choose who to add and which group or department they belong to.</p>
              {selected === 'person:add' || String(selected).endsWith(':add') ? (
                <PersonAddPanel
                  draft={draft}
                  defaultGroup={String(selected).endsWith(':add') && selected !== 'person:add' ? selected.replace(/:add$/, '') : ''}
                  onAdd={(groupKey, person) => {
                    const next = addPersonToGroup(draft, groupKey, person)
                    const index = readGroupPeople(next, groupKey).length - 1
                    setDraft(next)
                    setChoice(`${groupKey}:${index}`)
                  }}
                />
              ) : null}
              {TEAM_GROUPS.map(([key]) => {
                const people = draft[key] || []
                const parsed = parseListChoice(selected, key)
                if (parsed?.index == null) return null
                const person = people[parsed.index]
                return (
                  <div key={key}>
                    <ListEditor
                      items={people}
                      titleKey="name"
                      blank={PERSON_BLANK}
                      onlyIndex={parsed.index}
                      onRemoved={() => setChoice('person:add')}
                      onChange={(items) => {
                        const nextPerson = items[parsed.index]
                        const next = writeGroupPeople(draft, key, items)
                        setDraft(nextPerson ? syncPerson(next, nextPerson) : next)
                      }}
                    />
                    {person ? (
                      <PersonGroupsPanel
                        draft={draft}
                        person={person}
                        onAddToGroup={(groupKey) => setDraft(addPersonToGroup(draft, groupKey, person))}
                        onRemoveFromGroup={(groupKey) => {
                          setDraft(removePersonFromGroup(draft, groupKey, person))
                          if (groupKey === key) setChoice('person:add')
                        }}
                      />
                    ) : null}
                  </div>
                )
              })}
              {(draft.departments || []).map((department, departmentIndex) => {
                const people = department.people || []
                const parsed = parseListChoice(selected, `dept${departmentIndex}`)
                if (parsed?.index == null) return null
                const person = people[parsed.index]
                return (
                  <div key={department.id || departmentIndex}>
                    <ListEditor
                      items={people}
                      titleKey="name"
                      blank={PERSON_BLANK}
                      onlyIndex={parsed.index}
                      onRemoved={() => setChoice('person:add')}
                      onChange={(nextPeople) => {
                        const nextPerson = nextPeople[parsed.index]
                        const next = writeGroupPeople(draft, `dept${departmentIndex}`, nextPeople)
                        setDraft(nextPerson ? syncPerson(next, nextPerson) : next)
                      }}
                    />
                    {person ? (
                      <PersonGroupsPanel
                        draft={draft}
                        person={person}
                        onAddToGroup={(groupKey) => setDraft(addPersonToGroup(draft, groupKey, person))}
                        onRemoveFromGroup={(groupKey) => {
                          setDraft(removePersonFromGroup(draft, groupKey, person))
                          if (groupKey === `dept${departmentIndex}`) setChoice('person:add')
                        }}
                      />
                    ) : null}
                  </div>
                )
              })}
            </>
          ) : null}

          {tab === 'teams' ? (
            <>
              <h2>Teams</h2>
              <p className="note">Edit the Teams page banner and headings here. Open a group such as Board of Trustees to delete a person from that group. Use Add a department to create a new department. Open Missionaries to edit every profile.</p>
              {selected === 'page' ? <ObjectFields data={draft.teamsPage} onChange={(teamsPage) => setDraft({ ...draft, teamsPage })} /> : null}
              {TEAM_GROUPS.map(([key, label]) =>
                selected === `group:${key}` ? (
                  <TeamGroupEditor
                    key={key}
                    title={label}
                    people={draft[key] || []}
                    onDeletePerson={(person) => {
                      if (!confirmRemoveFromGroup(person, label)) return
                      setDraft(removePersonFromGroup(draft, key, person))
                    }}
                    onAddPerson={
                      <PersonAddPanel
                        draft={draft}
                        defaultGroup={key}
                        onAdd={(groupKey, person) => setDraft(addPersonToGroup(draft, groupKey, person))}
                      />
                    }
                  />
                ) : null,
              )}
              {selected === 'department:add' ? (
                <AddPanel
                  label="Add a department"
                  onAdd={() =>
                    addAndSelect(
                      draft.departments,
                      { id: `dept-${Date.now()}`, title: 'New department', people: [] },
                      'department',
                      (departments) => setDraft({ ...draft, departments }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'department')?.index != null ? (
                <DepartmentEditor
                  department={draft.departments[parseListChoice(selected, 'department').index]}
                  onChange={(department) => {
                    const index = parseListChoice(selected, 'department').index
                    const departments = draft.departments.map((item, itemIndex) => (itemIndex === index ? department : item))
                    setDraft({ ...draft, departments })
                  }}
                  onDelete={() => {
                    const index = parseListChoice(selected, 'department').index
                    const title = draft.departments[index]?.title || 'this department'
                    if (!window.confirm(`Delete ${title}?`)) return
                    setDraft({
                      ...draft,
                      departments: draft.departments.filter((_, itemIndex) => itemIndex !== index),
                    })
                    setChoice('department:add')
                  }}
                  onDeletePerson={(person) => {
                    const index = parseListChoice(selected, 'department').index
                    const title = draft.departments[index]?.title || 'this department'
                    if (!confirmRemoveFromGroup(person, title)) return
                    setDraft(removePersonFromGroup(draft, `dept${index}`, person))
                  }}
                  onAddPerson={
                    <PersonAddPanel
                      draft={draft}
                      defaultGroup={`dept${parseListChoice(selected, 'department').index}`}
                      onAdd={(groupKey, person) => setDraft(addPersonToGroup(draft, groupKey, person))}
                    />
                  }
                />
              ) : null}
            </>
          ) : null}

          {tab === 'partner' ? (
            <>
              <h2>Partner page</h2>
              {selected === 'page' ? <ObjectFields data={draft.partner} onChange={(partner) => setDraft({ ...draft, partner })} /> : null}
              {selected === 'gift:add' ? (
                <AddPanel
                  label="Add a gift option"
                  onAdd={() =>
                    addAndSelect(draft.partner.gifts, { title: '', text: '' }, 'gift', (gifts) =>
                      setDraft({ ...draft, partner: { ...draft.partner, gifts } }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'gift')?.index != null ? (
                <ListEditor
                  items={draft.partner.gifts}
                  blank={{ title: '', text: '' }}
                  onlyIndex={parseListChoice(selected, 'gift').index}
                  onRemoved={() => setChoice('gift:add')}
                  onChange={(gifts) => setDraft({ ...draft, partner: { ...draft.partner, gifts } })}
                />
              ) : null}
            </>
          ) : null}

          {tab === 'donate' ? (
            <>
              <h2>Donate page</h2>
              {selected === 'page' ? <ObjectFields data={draft.donate} onChange={(donate) => setDraft({ ...draft, donate })} /> : null}
              {selected === 'bank' ? <ObjectFields data={draft.bank} onChange={(bank) => setDraft({ ...draft, bank })} /> : null}
            </>
          ) : null}

          {tab === 'contact' ? (
            <>
              <h2>Contact page</h2>
              <ObjectFields data={draft.contact} onChange={(contact) => setDraft({ ...draft, contact })} />
            </>
          ) : null}

          {tab === 'stories' ? (
            <>
              <h2>Stories</h2>
              {selected === 'story:add' ? (
                <AddPanel
                  label="Add a story"
                  onAdd={() =>
                    addAndSelect(
                      draft.stories,
                      { slug: 'new-story', title: 'New story', image: '', imagePosition: '50% 50%', excerpt: '', body: [''] },
                      'story',
                      (stories) => setDraft({ ...draft, stories }),
                    )
                  }
                />
              ) : null}
              {parseListChoice(selected, 'story')?.index != null ? (
                <ListEditor
                  items={draft.stories}
                  blank={{ slug: 'new-story', title: 'New story', image: '', imagePosition: '50% 50%', excerpt: '', body: [''] }}
                  onlyIndex={parseListChoice(selected, 'story').index}
                  onRemoved={() => setChoice('story:add')}
                  onChange={(stories) => setDraft({ ...draft, stories })}
                />
              ) : null}
            </>
          ) : null}
        </section>
      </main>
    </div>
  )
}
