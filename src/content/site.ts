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
  /** Four words on the first screen, each linking to what proves it in the RHB study. */
  proofs: [
    { word: 'Precision', proof: 'No safety-rule breach in 51 full test rounds.', href: '#rhb-pass' },
    { word: 'Judgement', proof: 'Compared 684 chats. The bigger model added nothing, so the small one stayed.', href: '#rhb-684' },
    { word: 'Ownership', proof: 'Built the test harness. Pass rate from 82% to 96% or higher in three weeks.', href: '#rhb-pass' },
    { word: 'Leadership', proof: 'Lead a team of 3 engineers at RHB.', href: '#rhb-team' },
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
  { label: 'RHB study', href: '#rhb' },
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#where' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]
