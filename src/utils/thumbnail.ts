/** Target width for thumbnails (display is 200px height, so this is plenty). */
const THUMB_WIDTH = 200

/**
 * Returns a lower-resolution version of a Wikimedia thumbnail URL for faster loading.
 * Wikimedia URLs follow: .../thumb/x/xx/Filename.ext/XXXpx-Filename.ext
 * We replace the width to request a smaller image.
 */
export function thumbnailLowRes(url: string): string {
  if (!url.includes('upload.wikimedia.org') || !url.includes('/thumb/')) {
    return url
  }
  return url.replace(/\/(\d+)px-(?=[^/]+$)/, `/${THUMB_WIDTH}px-`)
}
