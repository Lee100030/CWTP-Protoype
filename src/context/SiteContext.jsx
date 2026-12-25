import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { seedSite } from '../data/site'
import {
  clearLocalSite,
  loadRemoteSite,
  readLocalDraft,
  readLocalSite,
  resetRemoteSite,
  saveRemoteSite,
  writeLocalDraft,
  writeLocalSite,
} from '../services/contentStore'
import { firebaseReady } from '../config/firebase'

const SiteContext = createContext(null)

function mergeContent(seed, saved) {
  if (Array.isArray(seed)) {
    if (!Array.isArray(saved)) return seed
    return saved.map((item, index) => (seed[index] == null ? item : mergeContent(seed[index], item)))
  }
  if (seed && typeof seed === 'object') {
    const next = { ...seed }
    if (saved && typeof saved === 'object') {
      for (const key of Object.keys(seed)) {
        next[key] = mergeContent(seed[key], saved[key])
      }
    }
    return next
  }
  return saved ?? seed
}

const retiredCopy = {
  'This is the video already published on the current CWTP home page.': seedSite.home.videoText,
  'These figures are the ones published on the current CWTP About page.': seedSite.about.povertyNote,
  'These names and roles follow the public Leadership Council page. Confirm the current roster with the office before using it for print or partnership materials.':
    seedSite.teamsPage.lead,
  'If you would like to volunteer, intern, or bring a summer team, email or call the office. The current public site asks visiting teams to download a form, fill it out, and send it in. Ask the office for the current form.':
    seedSite.partner.volunteerText,
  'These instructions follow the current public Donate page. Confirm the account with the office before a public launch.':
    seedSite.donate.lead,
  'The current site sends United States and Canada donors to the CWTP USA website.': seedSite.donate.usaText,
  'Philippine gifts go to the published BDO account. United States and Canada gifts go through CWTP USA.':
    seedSite.footer.giveText,
  'This detail can be added in admin. Confirm current information with the CWTP office.': seedSite.chrome.profileEmpty,
  'Contact the CWTP office for more information about this profile.': seedSite.chrome.profileEmpty,
  'In the Philippines, the published poverty level is USD 0.76 (Php 38) per day.':
    'In the Philippines, the poverty level is USD 0.76 (Php 38) per day.',
  '“A Sustainable Church In Every Slum.” The urban poor often live in cramped dwellings. Older and larger slums are harder to evangelize and organize. The published strategy names an ideal community of 300–500 houses, not more than five years old.':
    seedSite.programs[0].intro,
  'Youth mobilization, feeding, and the Alternative Learning System sit under this published program page. CWTP wants poor youth educated and trained so they can contribute to their family and community.':
    seedSite.programs[1].intro,
  'The current site names a feeding program for undernourished children as part of community development.':
    seedSite.programs[1].blocks[0].text,
  'CWTP aims to train 5 staff as master instructors or Instructional Managers who then train local teachers in the slum. Those local teachers should live in the community and continue the program for at least five years. Each year 100 to 200 out-of-school youths would be taught, with not less than 20% of finishers passing the government exam. Published class locations include Baras, Rizal and Kawit, Cavite.':
    seedSite.programs[1].blocks[2].text,
  'Community members, natural resources, and partner organizations keep the projects going. Mothers are trained, and CWTP works on markets for the products. Current published products include water lily bags, paper bead earrings, juice pack wallets, tarpaulin bags, and rice bags.':
    seedSite.programs[2].blocks[0].text,
  'Later Yuri was out of school again. He had to find work and settled in Pampanga as a househelper. His father was very sick with tuberculosis and could not work. The published story asks for prayer that Yuri would find another church where he can grow.':
    seedSite.stories[0].body[3],
}

function migrateSaved(value) {
  if (typeof value === 'string') return retiredCopy[value] ?? value
  if (Array.isArray(value)) return value.map(migrateSaved)
  if (value && typeof value === 'object') {
    const next = {}
    for (const [key, item] of Object.entries(value)) next[key] = migrateSaved(item)
    return next
  }
  return value
}

const retiredChrome = {
  profileOpenHint: { 'View profile': seedSite.chrome.profileOpenHint },
  profileInfoTitle: { Information: seedSite.chrome.profileInfoTitle },
  profileFamilyTitle: { 'Family information': seedSite.chrome.profileFamilyTitle },
  profileFundsTitle: { 'Funds to raise': seedSite.chrome.profileFundsTitle },
  profileVerseTitle: { 'Favorite verse': seedSite.chrome.profileVerseTitle },
  profileClose: { 'Close profile': seedSite.chrome.profileClose },
}

const retiredTeamsPage = {
  adminTitle: { 'Admin Team': seedSite.teamsPage.adminTitle },
}

function migrateChrome(site) {
  if (!site?.chrome) return site
  const chrome = { ...site.chrome }
  for (const [key, replacements] of Object.entries(retiredChrome)) {
    chrome[key] = replacements[chrome[key]] ?? chrome[key]
  }
  return { ...site, chrome }
}

function migrateTeamsPage(site) {
  if (!site?.teamsPage) return site
  const teamsPage = { ...site.teamsPage }
  for (const [key, replacements] of Object.entries(retiredTeamsPage)) {
    teamsPage[key] = replacements[teamsPage[key]] ?? teamsPage[key]
  }
  return { ...site, teamsPage }
}

function fillMissingTeamPhotos(site) {
  if (!Array.isArray(site.teams)) return site
  return {
    ...site,
    teams: site.teams.map((team) => {
      if (team?.photo || !team?.name?.includes('Bitungol')) return team
      return { ...team, photo: '/media/team/bitungol.jpg' }
    }),
  }
}

function fillCommunities(site) {
  const communities = Array.isArray(site.communities) ? site.communities : seedSite.communities
  return {
    ...site,
    communitiesPage: { ...seedSite.communitiesPage, ...(site.communitiesPage || {}) },
    communities: communities.map((community) => ({
      name: '',
      location: '',
      role: 'Church planting',
      photo: '',
      photoPosition: '50% 50%',
      bio: '',
      familyInfo: '',
      fundsNeeded: '',
      favoriteVerse: '',
      facebook: '',
      ...community,
    })),
  }
}

function fillDepartments(site) {
  const departments = Array.isArray(site.departments) ? site.departments : []
  return {
    ...site,
    departments: departments.map((department, index) => ({
      id: department?.id || `dept-${index + 1}`,
      title: department?.title || 'New department',
      people: (department?.people || []).map((person) => ({
        id: '',
        name: '',
        role: '',
        photo: '',
        photoPosition: '50% 50%',
        bio: '',
        familyInfo: '',
        fundsNeeded: '',
        favoriteVerse: '',
        facebook: '',
        ...person,
      })),
    })),
  }
}

const PERSON_GROUP_KEYS = [
  'board',
  'leadership',
  'shepherding',
  'missionaryFamilies',
  'singles',
  'teams',
  'churchPlantingDept',
  'ictDept',
  'adminTeam',
  'finance',
]

function fillPersonIds(site) {
  const seen = new Map()
  function stamp(people, prefix) {
    return (people || []).map((person, index) => {
      const matchKey = person?.name ? `${person.name}|${person.photo || ''}` : ''
      let id = person?.id
      if (!id && matchKey && seen.has(matchKey)) id = seen.get(matchKey)
      if (!id) id = `${prefix}-${index + 1}`
      if (matchKey) seen.set(matchKey, id)
      return {
        name: '',
        role: '',
        photo: '',
        photoPosition: '50% 50%',
        bio: '',
        familyInfo: '',
        fundsNeeded: '',
        favoriteVerse: '',
        facebook: '',
        ...person,
        id,
      }
    })
  }

  const next = { ...site }
  for (const key of PERSON_GROUP_KEYS) next[key] = stamp(site[key], key)
  next.departments = (site.departments || []).map((department, index) => ({
    ...department,
    people: stamp(department.people, department.id || `dept${index + 1}`),
  }))
  return next
}

function fillHomePageText(site) {
  const home = site.home || {}
  const org = site.org || {}
  return {
    ...site,
    home: {
      ...home,
      title: home.title || org.vision || seedSite.home.title,
      lead: home.lead || org.intro || seedSite.home.lead,
      visionText: home.visionText || org.vision || seedSite.home.visionText,
      missionText: home.missionText || org.mission || seedSite.home.missionText,
      videoId: home.videoId || org.videoId || seedSite.home.videoId,
    },
  }
}

function fillHomeCarousel(site, saved) {
  if (Array.isArray(saved?.home?.heroPhotos) && saved.home.heroPhotos.some((photo) => photo?.image)) {
    return site
  }
  const churchPhoto = seedSite.home.heroPhotos.find((photo) => photo.image === '/media/church.jpg')
  const firstImage = site.home?.heroImage || seedSite.home.heroImage
  const photos = [
    {
      image: firstImage,
      alt: site.home?.heroAlt || seedSite.home.heroAlt,
      imagePosition: site.home?.heroImagePosition || '50% 50%',
    },
  ]
  if (churchPhoto && firstImage !== churchPhoto.image) photos.push(churchPhoto)
  return {
    ...site,
    home: {
      ...site.home,
      heroIntervalSeconds: 10,
      heroPhotos: photos,
    },
  }
}

function normalizeSaved(saved) {
  if (!saved) return fillPersonIds(seedSite)
  return fillPersonIds(
    fillHomePageText(
      fillHomeCarousel(
        fillDepartments(fillCommunities(fillMissingTeamPhotos(migrateTeamsPage(migrateChrome(migrateSaved(mergeContent(seedSite, saved))))))),
        saved,
      ),
    ),
  )
}

function readSaved() {
  try {
    return normalizeSaved(readLocalDraft() || readLocalSite())
  } catch {
    return fillPersonIds(seedSite)
  }
}

export function SiteProvider({ children }) {
  const [site, setSite] = useState(readSaved)

  useEffect(() => {
    let active = true
    loadRemoteSite()
      .then((saved) => {
        if (!active || !saved) return
        writeLocalSite(saved)
        if (!readLocalDraft()) setSite(normalizeSaved(saved))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const theme = site.theme
    root.style.setProperty('--grad-from', theme.gradientFrom)
    root.style.setProperty('--grad-via', theme.gradientVia)
    root.style.setProperty('--grad-to', theme.gradientTo)
    root.style.setProperty('--header-from', theme.headerFrom)
    root.style.setProperty('--header-to', theme.headerTo)
    root.style.setProperty('--stats-from', theme.statsFrom)
    root.style.setProperty('--stats-to', theme.statsTo)
    root.style.setProperty('--give-from', theme.giveFrom)
    root.style.setProperty('--give-to', theme.giveTo)
    document.title = site.chrome.siteTitle
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', site.chrome.siteDescription)
  }, [site.theme, site.chrome.siteTitle, site.chrome.siteDescription])

  const value = useMemo(
    () => ({
      site,
      async saveSite(next) {
        writeLocalDraft(next)
        writeLocalSite(next)
        setSite(next)
      },
      async publishSite(next) {
        writeLocalDraft(next)
        if (!firebaseReady) {
          writeLocalSite(next)
          setSite(next)
          return { remote: false }
        }
        const published = await saveRemoteSite(next)
        writeLocalSite(published)
        writeLocalDraft(published)
        setSite(published)
        return { remote: true, site: published }
      },
      async resetSite() {
        clearLocalSite()
        setSite(fillPersonIds(seedSite))
        if (!firebaseReady) return
        await resetRemoteSite()
      },
    }),
    [site],
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite() {
  const value = useContext(SiteContext)
  if (!value) throw new Error('useSite must be used inside SiteProvider')
  return value
}
