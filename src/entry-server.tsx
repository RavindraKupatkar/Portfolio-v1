import { renderToString } from 'react-dom/server'
import App from './App'
import { SITE, LINKS } from './content/site'
import { PROJECTS } from './content/projects'
import { SKILLS } from './content/skills'

/**
 * Server entry, used only at build time by scripts/prerender.mjs.
 *
 * A React SPA serves every visitor a near-empty <div id="root">. Social
 * unfurlers (LinkedIn, Slack) do not execute JavaScript at all, and neither do
 * AI crawlers such as GPTBot, ClaudeBot or PerplexityBot — so the page was
 * effectively invisible to them. Prerendering to static HTML fixes that without
 * moving to a full SSR framework.
 */
export function render(): string {
  return renderToString(<App />)
}

/**
 * Structured data generated FROM the content modules, so it can never drift
 * away from what the page actually renders.
 */
export function jsonLd(): string {
  const person = {
    '@type': 'Person',
    '@id': `${SITE.url}/#person`,
    name: SITE.name,
    jobTitle: SITE.role,
    description:
      'AI engineer who builds and evaluates LLM, RAG and multi-agent systems, with a focus on LLM evaluation and guardrails.',
    url: SITE.url,
    email: `mailto:${LINKS.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Kuala Lumpur',
      addressCountry: 'MY',
    },
    sameAs: [LINKS.linkedin, LINKS.github],
    knowsAbout: SKILLS.flatMap((group) => group.skills.map((skill) => skill.name)).slice(0, 30),
  }

  const profilePage = {
    '@type': 'ProfilePage',
    '@id': `${SITE.url}/#page`,
    url: SITE.url,
    name: `${SITE.name}, ${SITE.role}`,
    mainEntity: { '@id': `${SITE.url}/#person` },
  }

  const projectList = {
    '@type': 'ItemList',
    name: 'Selected work',
    itemListElement: PROJECTS.map((project, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        name: project.title,
        description: project.summary,
        // the RHB assistant is the bank's product, worked on and not authored
        [project.id === 'rhb' ? 'contributor' : 'author']: { '@id': `${SITE.url}/#person` },
      },
    })),
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [person, profilePage, projectList],
  })
}
