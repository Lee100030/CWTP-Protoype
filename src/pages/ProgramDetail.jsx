import { Link, useParams } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'
import NotFound from './NotFound'

export default function ProgramDetail() {
  const { slug } = useParams()
  const { site } = useSite()
  const program = site.programs.find((item) => item.slug === slug)

  if (!program) return <NotFound />

  return (
    <>
      <section className="page-hero">
        <img src={program.hero} alt="" style={imagePositionStyle(program.heroPosition)} />
        <div className="hero-shade" />
        <div className="wrap">
          <p className="kicker">{program.kicker}</p>
          <h1>{program.title}</h1>
          <p className="lead">{program.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap stack-lg">
          {program.blocks.map((block, index) => (
            <Reveal
              as="article"
              className={block.image ? 'story-row' : 'card'}
              delay={Math.min(index, 4) * 50}
              key={block.title}
            >
              {block.image ? <img src={block.image} alt="" style={imagePositionStyle(block.imagePosition)} /> : null}
              <div>
                <h2>{block.title}</h2>
                <p>{block.text}</p>
              </div>
            </Reveal>
          ))}
          <Link className="btn" to="/programs">
            {site.chrome.backToPrograms}
          </Link>
        </div>
      </section>
    </>
  )
}
