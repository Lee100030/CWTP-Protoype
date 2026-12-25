import { useEffect, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { site } = useSite()
  const { chrome } = site
  const nav = [
    { to: '/', label: chrome.navHome },
    { to: '/about', label: chrome.navAbout },
    {
      to: '/programs',
      label: chrome.navPrograms,
      children: site.programs.map((program) => ({
        to: `/programs/${program.slug}`,
        label: program.title,
      })),
    },
    { to: '/communities', label: chrome.navCommunity },
    { to: '/teams', label: chrome.navTeams },
    { to: '/partner', label: chrome.navPartner },
    { to: '/contact', label: chrome.navContact },
  ]

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={scrolled ? 'site-header is-scrolled' : 'site-header'}>
      <a className="skip" href="#content">
        {site.chrome.skipLabel}
      </a>
      <div className="header-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <img src={site.org.logo} alt="Companion With The Poor" />
        </Link>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? site.chrome.closeLabel : site.chrome.menuLabel}
        </button>
        <nav id="site-nav" className={open ? 'site-nav open' : 'site-nav'} aria-label="Primary">
          {nav.map((item) =>
            item.children ? (
              <div className="nav-group" key={item.to}>
                <NavLink to={item.to} onClick={() => setOpen(false)}>
                  {item.label}
                </NavLink>
                <div className="nav-drop">
                  {item.children.map((child) => (
                    <NavLink key={child.to} to={child.to} onClick={() => setOpen(false)}>
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            ) : (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ),
          )}
          <Link className="btn btn-give" to="/donate" onClick={() => setOpen(false)}>
            {site.chrome.navDonate}
          </Link>
        </nav>
      </div>
    </header>
  )
}
