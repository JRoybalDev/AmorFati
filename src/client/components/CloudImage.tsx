import { env } from '@/client/env'
import type { ImgHTMLAttributes } from 'react'

// Drop-in replacement for next-cloudinary's <CldImage>: builds Cloudinary delivery
// URLs (with a responsive srcset) for either uploaded assets or remote "fetch" URLs.

const CLOUD_NAME = env.CLOUDINARY_CLOUD_NAME
const BREAKPOINTS = [256, 384, 640, 750, 828, 1080, 1200, 1920, 2560]
const SIZED_CROPS = new Set(['fill', 'thumb', 'crop', 'fill_pad', 'pad', 'lfill'])

type CloudImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> & {
  src: string
  width: number
  height: number
  format?: string
  quality?: string | number
  crop?: string
  gravity?: string
  deliveryType?: 'upload' | 'fetch'
}

function transformation(
  w: number,
  { width, height, crop = 'limit', gravity, format = 'auto', quality = 'auto' }: CloudImageProps
) {
  const parts = [`c_${crop}`]
  if (gravity) parts.push(`g_${gravity}`)
  parts.push(`w_${w}`)
  if (SIZED_CROPS.has(crop)) parts.push(`h_${Math.round((w * height) / width)}`)
  parts.push(`f_${format}`, `q_${quality}`)
  return parts.join(',')
}

function buildUrl(props: CloudImageProps, w: number) {
  const { src, deliveryType = 'upload' } = props
  const t = transformation(w, props)

  if (deliveryType === 'fetch') {
    return CLOUD_NAME ? `https://res.cloudinary.com/${CLOUD_NAME}/image/fetch/${t}/${encodeURIComponent(src)}` : src
  }
  if (src.includes('/image/upload/')) {
    return src.replace('/image/upload/', `/image/upload/${t}/`)
  }
  // Bare public ID
  return CLOUD_NAME ? `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${t}/${src}` : src
}

export function CloudImage(props: CloudImageProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { src, width, height, format, quality, crop, gravity, deliveryType, sizes, loading, ...imgProps } = props

  const widths = sizes
    ? [...new Set([...BREAKPOINTS.filter((bp) => bp < width * 2), width])].sort((a, b) => a - b)
    : [width, width * 2]
  const srcSet = widths.map((w) => `${buildUrl(props, w)} ${sizes ? `${w}w` : `${w / width}x`}`).join(', ')

  return (
    <img
      {...imgProps}
      src={buildUrl(props, width)}
      srcSet={srcSet}
      sizes={sizes}
      width={width}
      height={height}
      loading={loading ?? 'lazy'}
      decoding="async"
    />
  )
}
