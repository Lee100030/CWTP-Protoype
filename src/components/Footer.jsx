import { Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'

export default function Footer() {
  const { site } = useSite()
  const { org, footer } = site

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <img className="footer-logo" src={org.footerLogo} alt="" />
          <p className="footer-name">{org.legalName}</p>
          <p>{org.vision}</p>
        </div>
        <div>
          <h2>{footer.visitTitle}</h2>
          <p>{org.address}</p>
          <p>
            {site.chrome.phoneLabel}: <a href={`tel:${org.phone.replace(/[^\d+]/g, '')}`}>{org.phone}</a>
          </p>
          <p>
            {site.chrome.emailLabel}: <a href={`mailto:${org.email}`}>{org.email}</a>
          </p>
        </div>
        <div>
          <h2>{footer.followTitle}</h2>
          <ul className="footer-links">
            {org.socials.map((item) => (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noreferrer">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{footer.giveTitle}</h2>
          <p>{footer.giveText}</p>
          <Link className="btn btn-give" to="/donate">
            {footer.donateLabel}
          </Link>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>{footer.copyright}</p>
      </div>
    </footer>
  )
}
