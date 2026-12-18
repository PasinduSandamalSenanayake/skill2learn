/**
 * The largest image the site accepts, checked again on the server. A Firestore document can
 * hold 1 MB, and Vercel refuses requests over 4.5 MB.
 */
export const MAX_IMAGE_BYTES = 900 * 1024

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
}

/**
 * Makes a picture small enough to save, in the browser before it is sent. Photos straight
 * from a phone or camera are far bigger than the site ever shows them.
 * Throws when the file isn't a picture the browser can open.
 */
export async function shrinkImage(file: File, maxSide: number): Promise<File> {
  const picture = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(picture.width, picture.height))
  if (scale === 1 && file.size <= MAX_IMAGE_BYTES / 3) return file // Already small.

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(picture.width * scale))
  canvas.height = Math.max(1, Math.round(picture.height * scale))
  const context = canvas.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()

  for (const quality of [0.85, 0.7, 0.5]) {
    let image = await encode(canvas, 'image/webp', quality)
    if (image?.type !== 'image/webp') {
      // Safari can't make WebP. JPG has no see-through parts, so put white behind them.
      context.globalCompositeOperation = 'destination-over'
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      image = await encode(canvas, 'image/jpeg', quality)
    }
    if (image && image.size <= MAX_IMAGE_BYTES) return new File([image], 'image', { type: image.type })
  }
  throw new Error('The image is still too large.')
}
