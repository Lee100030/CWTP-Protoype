import { Link, useParams } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'
import NotFound from './NotFound'

export default function Story() {
  const { slug } = useParams()
  const { site } = useSite()
  const story = site.stories.find((item) => item.slug === slug)
  if (!story) return <NotFound />

  return (
    <>
      <section className="page-hero">
        <img src={story.image} alt="" style={imagePositionStyle(story.imagePosition)} />
        <div className="hero-shade" />
        <div className="wrap">
          <p className="kicker">{site.home.storiesKicker}</p>
          <h1>{story.title}</h1>
        </div>
      </section>
      <Reveal as="section" className="section">
        <div className="wrap prose">
          {story.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <Link className="btn" to="/">
            {site.chrome.backHome}
          </Link>
        </div>
      </Reveal>
    </>
  )
}
