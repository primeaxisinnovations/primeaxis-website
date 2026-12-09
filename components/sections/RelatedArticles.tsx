import Image from 'next/image'
import Link from 'next/link'
import type { Article, ArticleSection } from '@/types'
import { articleSectionLabel } from '@/lib/article-sections'
import { formatDate } from '@/lib/utils'

interface RelatedArticlesProps {
  articles: Article[]
  currentSlug?: string
  title: string
  excerpt: string
  tags?: string[]
  category?: string
  section?: ArticleSection
  heading?: string
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase()
}

function keywords(value: string): Set<string> {
  return new Set(
    value
      .toLocaleLowerCase()
      .match(/[a-z0-9]{4,}/g)
      ?.filter((word) => !['about', 'after', 'before', 'from', 'into', 'their', 'there', 'these', 'those', 'with'].includes(word)) ?? []
  )
}

function keywordOverlap(values: string[], query: Set<string>): number {
  const matched = new Set<string>()
  for (const value of values) {
    for (const word of keywords(value)) {
      if (query.has(word)) matched.add(word)
    }
  }
  return matched.size
}

function selectRelatedArticles({
  articles,
  currentSlug,
  title,
  excerpt,
  tags = [],
  category,
  section,
}: RelatedArticlesProps): Article[] {
  const currentTags = new Set(tags.map(normalize))
  const currentKeywords = keywords(`${title} ${excerpt}`)
  const candidates = articles
    .filter((article) => article.slug !== currentSlug)
    .map((article) => {
      const articleTags = (article.tags ?? []).map(normalize)
      const sharedTags = articleTags.filter((tag) => currentTags.has(tag)).length
      const keywordMatches = keywordOverlap([...articleTags, article.category], currentKeywords)
      const sameCategory = Boolean(category && normalize(article.category) === normalize(category))
      const sameSection = Boolean(section && article.section === section)
      const score =
        sharedTags * 100 +
        (sameCategory ? 60 : 0) +
        keywordMatches * 30 +
        (sameSection ? 20 : 0)

      return { article, score }
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(b.article.date).getTime() - new Date(a.article.date).getTime()
    )

  const selected = candidates.slice(0, 4)
  if (selected.length >= 3) return selected.map(({ article }) => article)

  const selectedSlugs = new Set(selected.map(({ article }) => article.slug))
  for (const candidate of candidates) {
    if (selected.length === 4) break
    if (selectedSlugs.has(candidate.article.slug)) continue
    selected.push(candidate)
    selectedSlugs.add(candidate.article.slug)
  }

  return selected.map(({ article }) => article)
}

export default function RelatedArticles(props: RelatedArticlesProps) {
  const related = selectRelatedArticles(props)
  if (related.length === 0) return null

  return (
    <section
      aria-labelledby="related-articles-heading"
      className="mt-[80px] border-t border-border pt-[60px] max-sm:mt-14 max-sm:pt-10"
    >
      <div className="mb-8">
        <span className="mb-3 block h-0.5 w-6 bg-gold" />
        <h2
          id="related-articles-heading"
          className="font-display text-[clamp(20px,2vw,28px)] font-semibold text-deep"
        >
          {props.heading ?? 'Related Intelligence'}
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {related.map((article) => (
          <Link
            key={article.slug}
            href={`/intelligence-hub/${article.slug}`}
            className="group flex min-h-full overflow-hidden border border-border bg-white transition-colors hover:border-gold"
          >
            {article.featuredImage && (
              <div className="relative min-h-[148px] w-[38%] shrink-0 bg-deep">
                <Image
                  src={article.featuredImage}
                  alt={article.title}
                  fill
                  sizes="(max-width: 768px) 38vw, 180px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
              <div>
                <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.12em] text-gold">
                  {article.category} · {articleSectionLabel(article.section)}
                </p>
                <h3 className="line-clamp-3 font-display text-base font-semibold leading-snug text-deep group-hover:text-gold">
                  {article.title}
                </h3>
              </div>
              <time
                dateTime={article.date}
                className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
              >
                {formatDate(article.date)}
              </time>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
