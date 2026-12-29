/** The docs, in reading order. One page each, so any of them can be linked to. The words are in components/site/docs-topics.tsx. */
export const topics = [
  { slug: '', group: 'Start', title: 'Introduction', lead: 'Page transitions for the Next.js App Router, yours to keep and change.' },
  { slug: 'install', group: 'Start', title: 'Install', lead: 'One command, three files.' },
  { slug: 'use', group: 'Start', title: 'Use it', lead: 'Wrap your layout once. Your links stay as they are.' },
  { slug: 'pick', group: 'Make it yours', title: 'Pick one', lead: 'Two kinds, and the kind decides how your site feels to click around.' },
  { slug: 'options', group: 'Make it yours', title: 'Options', lead: 'Every prop of every transition.' },
  { slug: 'colours', group: 'Make it yours', title: 'Colours', lead: 'Take a palette, or bring your own.' },
  { slug: 'write', group: 'Make it yours', title: 'Write your own', lead: 'Cover the page, uncover the next one. The rest is done for you.' },
  { slug: 'links', group: 'How it behaves', title: 'Links', lead: 'What plays, what doesn’t, and how to change page from code.' },
  { slug: 'loading', group: 'How it behaves', title: 'Loading', lead: 'Slow pages, and what a transition costs.' },
  { slug: 'accessibility', group: 'How it behaves', title: 'Accessibility', lead: 'Reduced motion, screen readers and older browsers.' },
  { slug: 'troubleshooting', group: 'Help', title: 'Troubleshooting', lead: 'When it doesn’t play, or doesn’t look right.' },
] as const

export type Topic = (typeof topics)[number]
export const topicHref = (t: Topic) => (t.slug ? `/docs/${t.slug}` : '/docs')
export const topicAt = (pathname: string) => Math.max(0, topics.findIndex((t) => topicHref(t) === pathname))
