import type { MetadataRoute } from 'next'
import {
  getPublicArticles,
  getPublicConversations,
  getPublicJobs,
  getPublicProfiles,
} from '@/lib/public-content'
import { CATEGORIES, categoryToSlug } from '@/lib/categories'
import { canonicalUrl, isoDate } from '@/lib/public-seo'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, conversations, profiles, jobs] = await Promise.all([
    getPublicArticles(),
    getPublicConversations(),
    getPublicProfiles(),
    getPublicJobs(),
  ])

  const staticPages: MetadataRoute.Sitemap = [
    { url: canonicalUrl('/'), changeFrequency: 'daily', priority: 1.0 },
    { url: canonicalUrl('/intelligence-hub'), changeFrequency: 'daily', priority: 0.8 },
    { url: canonicalUrl('/industry-news-reports'), changeFrequency: 'daily', priority: 0.8 },
    { url: canonicalUrl('/beyond-the-headlines'), changeFrequency: 'weekly', priority: 0.8 },
    { url: canonicalUrl('/executive-conversations'), changeFrequency: 'daily', priority: 0.8 },
    { url: canonicalUrl('/events'), changeFrequency: 'weekly', priority: 0.6 },
    { url: canonicalUrl('/profiles'), changeFrequency: 'weekly', priority: 0.7 },
    { url: canonicalUrl('/about'), changeFrequency: 'monthly', priority: 0.5 },
    { url: canonicalUrl('/services'), changeFrequency: 'monthly', priority: 0.5 },
    { url: canonicalUrl('/work-with-us'), changeFrequency: 'monthly', priority: 0.5 },
    { url: canonicalUrl('/contact'), changeFrequency: 'yearly', priority: 0.4 },
  ]

  const articlePages: MetadataRoute.Sitemap = articles.map((article) => ({
    url: canonicalUrl(`/intelligence-hub/${article.slug}`),
    lastModified: isoDate(article.date),
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const conversationPages: MetadataRoute.Sitemap = conversations.map((conversation) => ({
    url: canonicalUrl(`/executive-conversations/${conversation.slug}`),
    lastModified: isoDate(conversation.date),
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const contentPages: MetadataRoute.Sitemap = [
    { url: canonicalUrl('/jobs'), changeFrequency: 'weekly', priority: 0.6 },
    ...profiles.map((profile) => ({ url: canonicalUrl(`/profiles/${profile.slug}`), changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...jobs.map((job) => ({ url: canonicalUrl(`/jobs/${job.slug}`), changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...CATEGORIES.map((category) => ({ url: canonicalUrl(`/categories/${categoryToSlug(category)}`), changeFrequency: 'weekly' as const, priority: 0.5 })),
  ]

  return [...staticPages, ...articlePages, ...conversationPages, ...contentPages]
}
