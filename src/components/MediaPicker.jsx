import { useMedia } from '../context/MediaContext'

export default function MediaPicker({ open, onClose, onPick }) {
  const { library, uploadFiles } = useMedia()

  if (!open) return null

  async function handleUpload(event) {
    const files = [...(event.target.files || [])]
    event.target.value = ''
    if (!files.length) return
    const uploaded = await uploadFiles(files)
    if (uploaded[0]) onPick(uploaded[0].url)
  }

  return (
    <div className="media-picker-backdrop" onClick={onClose}>
      <div className="media-picker" role="dialog" aria-modal="true" aria-label="Choose a photo" onClick={(event) => event.stopPropagation()}>
        <div className="media-picker-head">
          <h3>Choose a photo</h3>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <label className="admin-upload">
          Upload photos
          <input type="file" accept="image/*" multiple onChange={handleUpload} />
        </label>
        <div className="media-grid">
          {library.map((item) => (
            <button className="media-tile" type="button" key={item.id} onClick={() => onPick(item.url)}>
              <img src={item.url} alt="" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
