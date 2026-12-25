function drawScaled(file, maxSize) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The image could not be read.'))
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas)
      }
      image.onerror = () => reject(new Error('The image could not be opened.'))
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export function fileToDataUrl(file, maxSize = 1400, keepPng = false) {
  return drawScaled(file, maxSize).then((canvas) =>
    keepPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.82),
  )
}

export function fileToBlob(file, maxSize = 1400, keepPng = false) {
  return drawScaled(file, maxSize).then(
    (canvas) =>
      new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('The image could not be prepared.'))
              return
            }
            resolve(blob)
          },
          keepPng ? 'image/png' : 'image/jpeg',
          keepPng ? undefined : 0.82,
        )
      }),
  )
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The image could not be read.'))
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(blob)
  })
}
