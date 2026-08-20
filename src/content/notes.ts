import type { Note } from '../types/content'

/**
 * Short technical notes.
 *
 * The Notes section auto-hides while this array is empty, so nothing
 * placeholder-looking ever ships. Add an entry and the section appears.
 *
 * The argument for writing these: the site currently *asserts* judgment
 * ("deciding what has to be true before a system is allowed near a customer").
 * A note *demonstrates* it — which is the strongest differentiator for a
 * senior/lead role, and the one thing that has to be in your own voice.
 *
 * Candidate topics drawn from existing material:
 *   - What we gate on before an LLM app ships
 *   - Why the compliance gate is terminal, not advisory
 *   - Retrieval accuracy came from chunking, not a bigger model
 */
export const NOTES: Note[] = []
