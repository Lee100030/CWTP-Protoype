import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

export default function Partner() {
  const { site } = useSite()
  const { partner, org } = site

  return (
    <>
      <section className="page-hero">
        <img src={partner.heroImage} alt="" style={imagePositionStyle(partner.heroImagePosition)} />
        <div className="hero-shade" />
        <div className="wrap">
          <p className="kicker">{partner.kicker}</p>
          <h1>{partner.title}</h1>
        </div>
      </section>

      <Reveal as="section" className="section" id="contribution">
        <div className="wrap">
          <p className="kicker">{partner.contributionKicker}</p>
          <h2>{partner.contributionTitle}</h2>
          <div className="card-grid three">
            {partner.gifts.map((gift) => (
              <article className="card" key={gift.title}>
                <h3>{gift.title}</h3>
                <p>{gift.text}</p>
              </article>
            ))}
          </div>
          <Link className="btn btn-give" to="/donate">
            {partner.donateLabel}
          </Link>
        </div>
      </Reveal>

      <Reveal as="section" className="section section-alt" id="plant">
        <div className="wrap split">
          <div>
            <p className="kicker">{partner.plantKicker}</p>
            <h2>{partner.plantTitle}</h2>
          </div>
          <div className="stack">
            <p>{partner.plantText1}</p>
            <p>{partner.plantText2}</p>
            <a className="btn" href={`mailto:${org.email}?subject=Church-planting%20partnership`}>
              {partner.plantButton}
            </a>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section" id="missionary">
        <div className="wrap split">
          <div>
            <p className="kicker">{partner.missionaryKicker}</p>
            <h2>{partner.missionaryTitle}</h2>
          </div>
          <p>
            {partner.missionaryLead} <a href={`mailto:${org.email}`}>{org.email}</a> {partner.missionaryOr} {org.phone}.
          </p>
        </div>
      </Reveal>

      <Reveal as="section" className="section section-alt" id="volunteer">
        <div className="wrap split">
          <div>
            <p className="kicker">{partner.volunteerKicker}</p>
            <h2>{partner.volunteerTitle}</h2>
          </div>
          <div className="stack">
            <p>{partner.volunteerText}</p>
            <a className="btn" href={`mailto:${org.email}?subject=Volunteer%20or%20summer%20team`}>
              {partner.volunteerButton}
            </a>
          </div>
        </div>
      </Reveal>
    </>
  )
}
