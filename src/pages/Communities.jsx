import { useState } from 'react'
import PersonCard from '../components/PersonCard'
import ProfileModal from '../components/ProfileModal'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

export default function Communities() {
  const { site } = useSite()
  const page = site.communitiesPage || {}
  const communities = site.communities || []
  const [selected, setSelected] = useState(null)
  const hint = site.chrome.profileOpenHint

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
      <Reveal as="section" className="section">
        <div className="wrap">
          <div className="people-grid community-grid">
            {communities.map((community) => (
              <PersonCard
                key={community.name}
                person={{
                  ...community,
                  role: [community.location, community.role].filter(Boolean).join(' · '),
                }}
                hint={hint}
                shape="landscape"
                onOpen={() =>
                  setSelected({
                    ...community,
                    role: [community.location, community.role].filter(Boolean).join(' · '),
                  })
                }
              />
            ))}
          </div>
        </div>
      </Reveal>
      {selected ? <ProfileModal person={selected} chrome={site.chrome} shape="landscape" onClose={() => setSelected(null)} /> : null}
    </>
  )
}
