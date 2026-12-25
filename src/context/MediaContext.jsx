import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { deleteMediaItem, loadMediaLibrary, publishMediaLibrary, uploadMediaFiles } from '../services/mediaStore'

const MediaContext = createContext(null)

export function MediaProvider({ children }) {
  const [library, setLibrary] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    loadMediaLibrary()
      .then((items) => {
        if (active) setLibrary(items)
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  const value = useMemo(
    () => ({
      library,
      ready,
      async uploadFiles(files, keepPng = false) {
        const uploaded = await uploadMediaFiles(files, keepPng)
        setLibrary((current) => [...uploaded, ...current.filter((item) => !uploaded.some((next) => next.id === item.id))])
        return uploaded
      },
      async removeItem(item) {
        await deleteMediaItem(item)
        setLibrary((current) => current.filter((entry) => entry.id !== item.id))
      },
      async publishLibrary() {
        const published = await publishMediaLibrary()
        if (published.length) {
          setLibrary((current) =>
            current.map((item) => published.find((entry) => entry.id === item.id) || item),
          )
        }
        return published
      },
    }),
    [library, ready],
  )

  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>
}

export function useMedia() {
  const value = useContext(MediaContext)
  if (!value) throw new Error('useMedia must be used inside MediaProvider')
  return value
}
