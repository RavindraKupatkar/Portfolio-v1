import type { NavItem } from '../types/content'

export const SITE = {
  name: 'Ravindra Kupatkar',
  /** Rendered as the H1, one word per line. */
  nameLines: ['Ravindra', 'Kupatkar'],
  role: 'AI Engineer',
  url: 'https://ravindra-portfolio-v1.web.app',
  say: 'I build AI agents, and the tests that catch their mistakes before those reach anyone.',
  where: 'Kuala Lumpur, at RHB Banking Group. Open to relocation and remote, one month notice.',
  location: 'Kuala Lumpur',
  timezone: 'UTC+8',
  notice: 'One month notice',
  /** Four words on the first screen. */
  proofs: [
    { word: 'Precision', line: 'Almost right is just wrong with good manners.' },
    { word: 'Judgement', line: 'Knowing the answer is nice. Knowing when to stop looking is better.' },
    { word: 'Ownership', line: 'I hand things back in better shape than I got them. Problems included.' },
    { word: 'Leadership', line: 'Credit gets passed around. Blame stops at my desk.' },
  ],
} as const

export const LINKS = {
  email: 'ravindra.kupatkar@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ravindragk/',
  github: 'https://github.com/RavindraKupatkar',
  resume: '/Ravindra_Kupatkar_Agentic_AI_Engineer.pdf',
} as const

/** Square crops of scripts/portrait-source.jpeg, made by `npm run portrait`. */
export const PORTRAIT = {
  avif: '/portrait.avif',
  webp: '/portrait.webp',
  jpg: '/portrait.jpg',
  width: 480,
  height: 480,
  alt: 'Ravindra Kupatkar',
}

export const NAV: NavItem[] = [
  { label: 'How I evaluate', href: '#evaluate' },
  { label: 'Work samples', href: '#samples' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#where' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]
