import type { NavItem } from '../types/content'

/**
 * The hero background video.
 *
 * This is the ONLY place the URL appears. sections/HeroMedia.tsx is the only
 * file that reads it, so swapping to a self-hosted asset later is a one-line
 * change with no other code movement.
 */
export const HERO_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4'

export const SITE = {
  name: 'Ravindra Kupatkar',
  firstName: 'Ravindra',
  role: 'Agentic AI Engineer',
  tagline: 'Multi-agent systems, evaluation, guardrails',
  location: 'Kuala Lumpur, Malaysia',
  timezone: 'UTC+8',
  url: 'https://ravindrakupatkar.com',
  intro:
    'I build multi-agent LLM systems for banks and regulated industries, and I own the part most teams skip — proving the agent behaves before it ships.',
  availability: 'Open to senior & lead roles',
  availabilityDetail: 'Europe, India, APAC or remote. Kuala Lumpur based, one month notice.',
} as const

export const LINKS = {
  email: 'ravindra.kupatkar@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ravindragk/',
  github: 'https://github.com/RavindraKupatkar',
  resume: '/Ravindra_Kupatkar_Agentic_AI_Engineer.pdf',
} as const

/**
 * Portrait. Drop a file into public/ and set the path here; About falls back to
 * a type-only layout while this is null, so nothing looks broken or placeholder.
 */
export const PORTRAIT: { src: string; width: number; height: number; alt: string } | null = null

export const NAV: NavItem[] = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]
