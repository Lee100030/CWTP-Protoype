import { useState } from 'react'
import Reveal from '../components/Reveal'
import { useSite } from '../context/SiteContext'

export default function Contact() {
  const [sent, setSent] = useState(false)
  const { site } = useSite()
  const { contact, org } = site

  function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent(`CWTP website: ${data.get('topic')}`)
    const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`)
    window.location.href = `mailto:${org.email}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <>
      <section className="page-hero compact">
        <div className="wrap">
          <p className="kicker">{contact.kicker}</p>
          <h1>{contact.title}</h1>
        </div>
      </section>
      <Reveal as="section" className="section">
        <div className="wrap split">
          <div className="stack">
            <article className="card">
              <h2>{contact.officeTitle}</h2>
              <p>{org.address}</p>
              <p>
                {site.chrome.phoneLabel}: {org.phone}
              </p>
              <p>
                {site.chrome.emailLabel}: <a href={`mailto:${org.email}`}>{org.email}</a>
              </p>
            </article>
            <article className="card">
              <h2>{contact.followTitle}</h2>
              <ul className="footer-links">
                {org.socials.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} target="_blank" rel="noreferrer">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          </div>
          <form className="card form" onSubmit={handleSubmit}>
            <h2>{contact.formTitle}</h2>
            <p>{contact.formText}</p>
            <label>
              {site.chrome.contactName}
              <input name="name" required />
            </label>
            <label>
              {site.chrome.contactEmail}
              <input name="email" type="email" required />
            </label>
            <label>
              {site.chrome.contactTopic}
              <select name="topic" defaultValue={site.chrome.topicGeneral}>
                <option>{site.chrome.topicGeneral}</option>
                <option>{site.chrome.topicPlanting}</option>
                <option>{site.chrome.topicMissionary}</option>
                <option>{site.chrome.topicVolunteer}</option>
                <option>{site.chrome.topicDonation}</option>
              </select>
            </label>
            <label>
              {site.chrome.contactMessage}
              <textarea name="message" rows="6" required />
            </label>
            <button className="btn btn-give" type="submit">
              {contact.formButton}
            </button>
            {sent ? (
              <p className="note">
                {site.chrome.contactFallback} {org.email}.
              </p>
            ) : null}
          </form>
        </div>
      </Reveal>
    </>
  )
}
