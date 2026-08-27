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
  /** Rendered as the hero H1, one word per line. */
  nameLines: ['Ravindra', 'Kupatkar'],
  firstName: 'Ravindra',
  role: 'Agentic AI Engineer',
  tagline: 'Multi-agent systems, evaluation, guardrails',
  location: 'Kuala Lumpur, Malaysia',
  timezone: 'UTC+8',
  url: 'https://ravindra-portfolio-v1.vercel.app',
  intro:
    'I build multi-agent LLM systems for banks and regulated industries, and I own the part most teams skip — proving the agent behaves before it ships.',
  availability: 'Open to senior & lead roles',
  availabilityDetail: 'Open to relocation and remote. Kuala Lumpur based, one month notice.',
} as const

export const LINKS = {
  email: 'ravindra.kupatkar@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ravindragk/',
  github: 'https://github.com/RavindraKupatkar',
  resume: '/Ravindra_Kupatkar_Agentic_AI_Engineer.pdf',
} as const

/**
 * Portrait. Sources are derived from public/pic.jpeg by `npm run portrait`,
 * which crops square biased upward and emits AVIF/WebP/JPEG at 2x render size
 * (144 kB original -> 33 kB AVIF).
 *
 * About falls back to a type-only layout if this is null.
 */
export const PORTRAIT: {
  avif: string
  webp: string
  jpg: string
  width: number
  height: number
  alt: string
} | null = {
  avif: '/portrait.avif',
  webp: '/portrait.webp',
  jpg: '/portrait.jpg',
  width: 480,
  height: 480,
  alt: 'Ravindra Kupatkar',
}

export const NAV: NavItem[] = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]
