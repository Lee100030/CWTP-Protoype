import { imagePositionStyle } from '../utils/imagePosition'

export default function PersonCard({ person, hint, onOpen, shape = 'portrait' }) {
  return (
    <button className={shape === 'landscape' ? 'person-card landscape' : 'person-card'} type="button" onClick={() => onOpen(person)}>
      <span className={shape === 'landscape' ? 'person-photo landscape' : 'person-photo'}>
        {person.photo ? <img src={person.photo} alt="" style={imagePositionStyle(person.photoPosition)} /> : <div className="person-fallback" aria-hidden="true" />}
      </span>
      <h3>{person.name}</h3>
      {person.role ? <p>{person.role}</p> : null}
      <span className="person-open">{hint}</span>
    </button>
  )
}
