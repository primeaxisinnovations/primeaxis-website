import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CATEGORIES, categoryToSlug } from '@/lib/categories'
import { breadcrumbList, canonicalUrl, sectionMetadata, serializeJsonLd } from '@/lib/public-seo'

export const dynamic = 'force-static'

type Props = { params: Promise<{ slug: string }> }

function getCategory(slug: string): string | undefined {
  return CATEGORIES.find((item) => categoryToSlug(item) === slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug
  const category = getCategory(slug)
  if (!category) {
    return {
      title: 'Category not found | PrimeAxis',
      robots: { index: false, follow: false },
    }
  }

  const description = `PrimeAxis intelligence and strategic commentary on ${category}.`
  return sectionMetadata({
    path: `/categories/${categoryToSlug(category)}`,
    title: `${category} | PrimeAxis`,
    description,
  })
}

export default async function CategoryPage({ params }: Props) {
  const slug = (await params).slug
  const category = getCategory(slug)
  if (!category) notFound()

  const categoryUrl = canonicalUrl(`/categories/${categoryToSlug(category)}`)
  const breadcrumbs = breadcrumbList([
    { name: 'Home', url: canonicalUrl('/') },
    { name: 'Intelligence', url: canonicalUrl('/intelligence-hub') },
    { name: category, url: categoryUrl },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
      />
      <main className="min-h-screen bg-cream px-6 py-16 md:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold">PrimeAxis Intelligence</p>
          <h1 className="mt-4 font-display text-5xl text-deep md:text-7xl">{category}</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            Explore PrimeAxis reporting, analysis and executive perspective across {category}.
          </p>
          <Link
            href="/intelligence-hub"
            className="mt-10 inline-block border border-deep px-6 py-3 font-mono text-xs uppercase tracking-wider text-deep hover:bg-deep hover:text-cream"
          >
            Browse intelligence
          </Link>
        </div>
      </main>
    </>
  )
}
