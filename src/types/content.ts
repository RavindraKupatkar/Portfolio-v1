/** Shared content types. The site renders whatever these describe. */

/**
 * Project schematics.
 *
 * Modelled as a linear chain of stages plus branches hanging off named stages,
 * because that is what all four of these diagrams actually are. The previous
 * implementation hardcoded magic pixel coordinates inside four if-branches and
 * set `fontSize="8.5"` in SVG *user space* — at a card's real ~300px mobile
 * width that resolved to roughly 4.9 effective px, which no CSS unit can fix.
 *
 * Rendering these as HTML boxes on a CSS grid instead means labels inherit the
 * fluid type scale (and its 12px floor), stay selectable and translatable, and
 * are readable by screen readers. Connectors are CSS, so the whole thing
 * reflows from a horizontal chain to a vertical one via a container query with
 * no geometry recalculation.
 */
export type DiagramStage = {
  id: string
  label: string
  /** Emphasised — the stage that does the real work */
  accent?: boolean
  /** A decision point that can reject; drawn in --color-reject */
  gate?: boolean
  /**
   * What this stage actually does. When present the node becomes a real
   * <button> that discloses this text — the one interaction on the site that
   * adds information rather than decoration. The copy lives in the DOM either
   * way, so screen readers and crawlers get it without interacting.
   */
  detail?: string
}

export type DiagramBranch = {
  /** id of the stage this hangs off */
  from: string
  label: string
  /** Optional own id, so a live trace can target this branch as a step. */
  id?: string
  /** A rejection / fallback path rather than the happy path */
  reject?: boolean
}

/**
 * One step in a replayable trace.
 *
 * `node` is a stage id or a branch id. `status` drives the visual state:
 * running (in flight), pass (released), reject (the gate saying no).
 */
export type TraceStep = {
  node: string
  status: 'run' | 'pass' | 'reject'
  /** The line written to the trace log as this step executes. */
  log: string
  /** Milliseconds this step holds before the next one. */
  ms?: number
}

export type DiagramTrace = {
  /**
   * Shown verbatim above the trace. This is a fabricated example, and it says
   * so on screen — nothing here is taken from a client system.
   */
  disclaimer: string
  query: string
  steps: TraceStep[]
}

export type DiagramSpec = {
  stages: DiagramStage[]
  branches: DiagramBranch[]
  /** When present the schematic renders as a looping, pausable live trace. */
  trace?: DiagramTrace
  caption: string
  /** Accessible description of what the schematic shows */
  alt: string
}

export type ProjectLinks = {
  repo?: string
  demo?: string
  writeup?: string
}

/**
 * A headline number.
 *
 * `value` is the finished string and is what renders server-side, under
 * reduced motion, and with JavaScript disabled — so it is always correct
 * before anything animates.
 *
 * `countTo` opts a metric into the count-up animation. It is deliberately
 * explicit rather than parsed from `value`: a first-number parser would
 * mangle "7s → 3s" (counting to 7) and choke on "Grafana".
 */
export type Metric = {
  value: string
  label: string
  countTo?: number
  prefix?: string
  suffix?: string
  decimals?: number
}

export type Project = {
  id: string
  title: string
  kicker: string
  org: string
  /** Optional — personal projects do not always carry one. */
  period?: string
  problem: string
  approach: string
  outcome: string[]
  stack: string[]
  /**
   * Headline numbers, surfaced above the body copy. They were previously buried
   * inside `outcome` prose.
   */
  metrics?: Metric[]
  /**
   * Client engagements cannot be open-sourced. When `links` is absent the card
   * says so explicitly rather than leaving an unexplained silence.
   */
  links?: ProjectLinks
  confidential?: boolean
  /**
   * The third case: work that is neither linkable nor a client engagement, so
   * neither the link row nor the `confidential` lock line fits.
   */
  linksNote?: string
  diagram: string
}

export type ExperienceEntry = {
  role: string
  org: string
  note?: string
  period: string
  place: string
  points: string[]
}

export type SkillGroup = {
  group: string
  items: string[]
}

export type NavItem = {
  label: string
  href: string
}

/** Short technical notes. Section auto-hides while this list is empty. */
export type Note = {
  slug: string
  title: string
  date: string
  summary: string
  href?: string
}
