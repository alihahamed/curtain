import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { bodies } from '@/components/site/docs-topics'
import { topicHref, topics } from '@/lib/docs'

type Props = { params: Promise<{ topic?: string[] }> }

const find = async ({ params }: Props) => {
  const slug = (await params).topic?.join('/') ?? ''
  return topics.find((t) => t.slug === slug)
}

export const dynamicParams = false
export const generateStaticParams = () => topics.map((t) => ({ topic: t.slug ? [t.slug] : [] }))

export async function generateMetadata(props: Props): Promise<Metadata> {
  const t = await find(props)
  return t ? { title: t.slug ? `${t.title} · Docs` : 'Docs', description: t.lead, alternates: { canonical: topicHref(t) } } : {}
}

export default async function DocsTopic(props: Props) {
  const t = await find(props)
  if (!t) notFound()
  const Body = bodies[t.slug]
  return <Body />
}
