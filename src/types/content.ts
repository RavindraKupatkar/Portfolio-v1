export type Project = {
  id: string
  title: string
  org: string
  period?: string
  summary: string
  numbers: { value: string; label: string }[]
  stack: string[]
  repo?: string
}

export type ExperienceEntry = {
  role: string
  org: string
  note?: string
  period: string
  place: string
  projects: string[]
}

export type NavItem = { label: string; href: string }
