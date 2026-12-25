import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'

export default function NotFound() {
  const { site } = useSite()

  return (
    <Reveal as="section" className="section">
      <div className="wrap">
        <p className="kicker">{site.chrome.notFoundKicker}</p>
        <h1>{site.chrome.notFoundTitle}</h1>
        <Link className="btn" to="/">
          {site.chrome.notFoundButton}
        </Link>
      </div>
    </Reveal>
  )
}
