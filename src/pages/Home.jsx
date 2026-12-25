import { Link } from 'react-router-dom'
import HeroCarousel from '../components/HeroCarousel'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

export default function Home() {
  const { site } = useSite()
  const { org, home, stats, distinctives, programs, history, stories } = site

  return (
    <>
      <section className="hero">
        <HeroCarousel
          photos={home.heroPhotos}
          intervalSeconds={home.heroIntervalSeconds}
          fallbackImage={home.heroImage}
          fallbackAlt={home.heroAlt}
          fallbackPosition={home.heroImagePosition}
        />
        <div className="hero-shade" />
        <div className="wrap hero-copy">
          <p className="kicker">{home.kicker}</p>
          <h1>{home.title || org.vision}</h1>
          <p className="lead">{home.lead || org.intro}</p>
          <div className="hero-actions">
            <Link className="btn btn-give" to="/donate">
              {home.donateLabel}
            </Link>
            <Link className="btn btn-ghost" to="/programs">
              {home.workLabel}
            </Link>
          </div>
        </div>
      </section>

      <Reveal as="section" className="stats-band">
        <div className="wrap stats-grid">
          {stats.map((item) => (
            <div key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="section">
        <div className="wrap split">
          <div>
            <p className="kicker">{home.visionKicker}</p>
            <h2>{home.visionText || org.vision}</h2>
          </div>
          <div>
            <p className="kicker">{home.missionKicker}</p>
            <h2>{home.missionText || org.mission}</h2>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section section-alt">
        <div className="wrap">
          <p className="kicker">{home.distinctivesKicker}</p>
          <h2>{home.distinctivesTitle}</h2>
          <div className="card-grid three">
            {distinctives.map((item) => (
              <article className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">{home.programsKicker}</p>
              <h2>{home.programsTitle}</h2>
            </div>
            <Link to="/programs">{home.programsLink}</Link>
          </div>
          <div className="card-grid two">
            {programs.map((program) => (
              <Link className="media-card" key={program.slug} to={`/programs/${program.slug}`}>
                <img src={program.image} alt="" style={imagePositionStyle(program.imagePosition)} />
                <div>
                  <h3>{program.title}</h3>
                  <p>{program.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section section-dark">
        <div className="wrap">
          <p className="kicker">{home.historyKicker}</p>
          <h2>{home.historyTitle}</h2>
          <div className="timeline">
            {history.map((item) => (
              <article key={item.year}>
                <strong>{item.year}</strong>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section">
        <div className="wrap">
          <p className="kicker">{home.storiesKicker}</p>
          <h2>{home.storiesTitle}</h2>
          <div className="card-grid two">
            {stories.map((story) => (
              <Link className="media-card" key={story.slug} to={`/stories/${story.slug}`}>
                <img src={story.image} alt="" style={imagePositionStyle(story.imagePosition)} />
                <div>
                  <h3>{story.title}</h3>
                  <p>{story.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section">
        <div className="wrap video-block">
          <div>
            <p className="kicker">{home.videoKicker}</p>
            <h2>{home.videoTitle}</h2>
            <p>{home.videoText}</p>
          </div>
          <div className="video-frame">
            <iframe
              title="Companion With The Poor video"
              src={`https://www.youtube.com/embed/${home.videoId || org.videoId}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="give-band">
        <div className="wrap give-inner">
          <div>
            <p className="kicker">{home.giveKicker}</p>
            <h2>{home.giveTitle}</h2>
          </div>
          <div className="hero-actions">
            <Link className="btn btn-light" to="/donate">
              {home.giveDonateLabel}
            </Link>
            <Link className="btn btn-ghost-light" to="/partner">
              {home.givePartnerLabel}
            </Link>
          </div>
        </div>
      </Reveal>
    </>
  )
}
