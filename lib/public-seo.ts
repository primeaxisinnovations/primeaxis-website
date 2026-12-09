import type { Metadata } from 'next'

export const CANONICAL_SITE_URL = 'https://www.primeaxisinnovations.com.ng'

export function canonicalUrl(path: string): string {
  const parsedUrl = new URL(path, CANONICAL_SITE_URL)
  const url = new URL(`${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`, CANONICAL_SITE_URL)
  url.search = ''
  url.hash = ''
  return url.toString()
}

export function absoluteImageUrl(image?: string): string | undefined {
  if (!image?.trim()) return undefined

  try {
    const url = new URL(image, `${CANONICAL_SITE_URL}/`)
    if (
      url.hostname.toLowerCase() === 'primeaxisinnovations.com.ng' ||
      url.hostname.toLowerCase() === 'www.primeaxisinnovations.com.ng'
    ) {
      url.protocol = 'https:'
      url.host = 'www.primeaxisinnovations.com.ng'
    }
    return url.toString()
  } catch {
    return undefined
  }
}

export function seoDescription(value: string | undefined, fallback: string): string {
  const text = value?.replace(/\s+/g, ' ').trim() || fallback
  if (text.length <= 160) return text

  const shortened = text.slice(0, 157)
  const boundary = shortened.lastIndexOf(' ')
  return `${shortened.slice(0, boundary > 0 ? boundary : shortened.length).trimEnd()}…`
}

export function isoDate(value: string): string | undefined {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function breadcrumbList(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function sectionMetadata({
  path,
  title,
  description,
}: {
  path: string
  title: string
  description: string
}): Metadata {
  const url = canonicalUrl(path)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'PrimeAxis',
      type: 'website',
      images: [{ url: canonicalUrl('/logo.png'), alt: 'PrimeAxis' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [canonicalUrl('/logo.png')],
    },
  }
}
