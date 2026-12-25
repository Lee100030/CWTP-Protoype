import { useState } from 'react'
import PersonCard from '../components/PersonCard'
import ProfileModal from '../components/ProfileModal'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

function Group({ title, people, hint, alt = false, onOpen, emptyText }) {
  const members = people || []
  return (
    <Reveal as="section" className={alt ? 'section section-alt' : 'section'}>
      <div className="wrap">
        <h2>{title}</h2>
        {members.length ? (
          <div className="people-grid">
            {members.map((person) => (
              <PersonCard key={person.name} person={person} hint={hint} onOpen={onOpen} />
            ))}
          </div>
        ) : (
          <p className="note">{emptyText}</p>
        )}
      </div>
    </Reveal>
  )
}

export default function Teams() {
  const { site } = useSite()
  const page = site.teamsPage
  const [selected, setSelected] = useState(null)
  const hint = site.chrome.profileOpenHint
  const emptyText = site.chrome.profileEmpty

  return (
    <>
      <section className="page-hero">
        <img src={page.heroImage} alt="" style={imagePositionStyle(page.heroImagePosition)} />
        <div className="hero-shade" />
        <div className="wrap">
          <p className="kicker">{page.kicker}</p>
          <h1>{page.title}</h1>
          <p className="lead">{page.lead}</p>
        </div>
      </section>
      <Group title={page.botTitle} people={site.board || []} hint={hint} onOpen={setSelected} />
      <Group title={page.leadershipTitle} people={site.leadership} hint={hint} onOpen={setSelected} />
      <Group title={page.shepherdingTitle} people={site.shepherding} hint={hint} onOpen={setSelected} />
      <Group title={page.familiesTitle} people={site.missionaryFamilies} hint={hint} onOpen={setSelected} />
      <Group title={page.singlesTitle} people={site.singles} hint={hint} onOpen={setSelected} />
      <Group title={page.teamsTitle} people={site.teams} hint={hint} onOpen={setSelected} alt />
      <Group title={page.churchPlantingTitle} people={site.churchPlantingDept} hint={hint} onOpen={setSelected} emptyText={emptyText} />
      <Group title={page.ictTitle} people={site.ictDept} hint={hint} onOpen={setSelected} emptyText={emptyText} alt />
      <Group title={page.adminTitle} people={site.adminTeam} hint={hint} onOpen={setSelected} emptyText={emptyText} />
      <Group title={page.financeTitle} people={site.finance} hint={hint} onOpen={setSelected} />
      {(site.departments || []).map((department, index) => (
        <Group
          key={department.id || `${department.title}-${index}`}
          title={department.title}
          people={department.people}
          hint={hint}
          onOpen={setSelected}
          emptyText={emptyText}
          alt={index % 2 === 1}
        />
      ))}
      {selected ? <ProfileModal person={selected} chrome={site.chrome} onClose={() => setSelected(null)} /> : null}
    </>
  )
}
