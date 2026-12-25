import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

export default function Programs() {
  const { site } = useSite()
  const { programsPage, programs } = site

  return (
    <>
      <section className="page-hero">
        <img src={programsPage.heroImage} alt="" style={imagePositionStyle(programsPage.heroImagePosition)} />
        <div className="hero-shade" />
        <div className="wrap">
          <p className="kicker">{programsPage.kicker}</p>
          <h1>{programsPage.title}</h1>
          <p className="lead">{programsPage.lead}</p>
        </div>
      </section>
      <Reveal as="section" className="section">
        <div className="wrap card-grid two">
          {programs.map((program) => (
            <Link className="media-card" key={program.slug} to={`/programs/${program.slug}`}>
              <img src={program.image} alt="" style={imagePositionStyle(program.imagePosition)} />
              <div>
                <p className="kicker">{program.kicker}</p>
                <h2>{program.title}</h2>
                <p>{program.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </Reveal>
    </>
  )
}
