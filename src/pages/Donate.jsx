import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'
import { imagePositionStyle } from '../utils/imagePosition'

export default function Donate() {
  const { site } = useSite()
  const { donate, bank, org } = site

  return (
    <>
      <section className="page-hero">
        <img src={donate.heroImage} alt="" style={imagePositionStyle(donate.heroImagePosition)} />
        <div className="hero-shade" />
        <div className="wrap">
          <p className="kicker">{donate.kicker}</p>
          <h1>{donate.title}</h1>
          <p className="lead">{donate.lead}</p>
        </div>
      </section>

      <Reveal as="section" className="section">
        <div className="wrap split">
          <article className="card">
            <p className="kicker">{donate.phKicker}</p>
            <h2>{donate.phTitle}</h2>
            <p>{donate.phText}</p>
            <div className="account">
              <p>{bank.name}</p>
              <p>
                {site.chrome.accountNameLabel}: {bank.accountName}
              </p>
              <p>{bank.accountType}</p>
              <p>
                {site.chrome.accountNumberLabel}: {bank.accountNumber}
              </p>
            </div>
          </article>
          <article className="card">
            <p className="kicker">{donate.usaKicker}</p>
            <h2>{donate.usaTitle}</h2>
            <p>{donate.usaText}</p>
            <a className="btn btn-give" href={org.usaDonateUrl} target="_blank" rel="noreferrer">
              {donate.usaButton}
            </a>
          </article>
        </div>
      </Reveal>
    </>
  )
}
