import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

export default function About() {
  const { site } = useSite()
  const { org, about, poverty, history } = site

  return (
    <>
      <section className="page-hero">
        <img src={about.heroImage} alt="" style={imagePositionStyle(about.heroImagePosition)} />
        <div className="hero-shade" />
        <div className="wrap">
          <p className="kicker">{about.kicker}</p>
          <h1>{about.title}</h1>
          <p className="lead">{org.intro}</p>
        </div>
      </section>

      <Reveal as="section" className="section">
        <div className="wrap">
          <p className="kicker">{about.povertyKicker}</p>
          <h2>{about.povertyTitle}</h2>
          <div className="card-grid two">
            {poverty.map((item) => (
              <article className="card" key={item.value}>
                <h3>{item.value}</h3>
                <p>{item.label}</p>
              </article>
            ))}
          </div>
          {about.povertyNote ? <p className="note">{about.povertyNote}</p> : null}
        </div>
      </Reveal>

      <Reveal as="section" className="section section-alt">
        <div className="wrap split">
          <div>
            <p className="kicker">{about.successKicker}</p>
            <h2>{about.successTitle}</h2>
          </div>
          <div className="stack">
            <p>{about.successIntro}</p>
            <article className="card">
              <h3>{about.personalTitle}</h3>
              <p>{about.personalText}</p>
            </article>
            <article className="card">
              <h3>{about.communityTitle}</h3>
              <p>{about.communityText}</p>
            </article>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section">
        <div className="wrap">
          <p className="kicker">{about.historyKicker}</p>
          <h2>{about.historyTitle}</h2>
          <div className="timeline light">
            {history.map((item) => (
              <article key={item.year}>
                <strong>{item.year}</strong>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>
    </>
  )
}
