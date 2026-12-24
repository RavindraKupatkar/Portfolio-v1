export type Team = 'builder' | 'tester' | 'troublemaker' | 'watcher' | 'ravindra'

export type CrewId =
  | 'intent' | 'clarify' | 'facts' | 'writer' | 'memory' | 'librarian' | 'sorter' | 'redact'
  | 'customer' | 'changer' | 'banker' | 'rules' | 'judge' | 'quote' | 'outcome' | 'gate'
  | 'forger' | 'hider' | 'boss' | 'coder' | 'thief'
  | 'hollow' | 'monitor' | 'cost' | 'rav'

export const CREW: { id: CrewId; team: Team; name: string; job: string }[] = [
  { id: 'intent', team: 'builder', name: 'Intent reader', job: 'Works out what the customer wants. The first step of the pipeline.' },
  { id: 'clarify', team: 'builder', name: 'Clarifier', job: 'Asks a question when the request is unclear.' },
  { id: 'facts', team: 'builder', name: 'Fact finder', job: 'Grounds the answer in facts it retrieved.' },
  { id: 'writer', team: 'builder', name: 'Writer', job: 'Writes the reply.' },
  { id: 'memory', team: 'builder', name: 'Memory keeper', job: 'Keeps the conversation memory, moved to Redis to make replies faster.' },
  { id: 'librarian', team: 'builder', name: 'Librarian', job: 'Searches bank product documents with retrieval (RAG).' },
  { id: 'sorter', team: 'builder', name: 'Sorter', job: 'Sorts vehicle complaints into more than 30 issue types.' },
  { id: 'redact', team: 'builder', name: 'Redactor', job: 'Finds and masks personal data.' },
  { id: 'customer', team: 'tester', name: 'Test customer', job: 'An LLM that plays the customer against a mock bank.' },
  { id: 'changer', team: 'tester', name: 'Mind-changer', job: 'Changes the request halfway through the chat.' },
  { id: 'banker', team: 'tester', name: 'Mock banker', job: 'Runs the pretend bank, so no real money moves.' },
  { id: 'rules', team: 'tester', name: 'Rule checker', job: 'Checks every turn with plain-code safety rules.' },
  { id: 'judge', team: 'tester', name: 'Judge', job: 'An LLM that grades the finished chat and must quote it.' },
  { id: 'quote', team: 'tester', name: 'Quote checker', job: 'Code that checks each criticism quotes a real turn.' },
  { id: 'outcome', team: 'tester', name: 'Outcome checker', job: 'Code that checks how the chat ended. Running in shadow.' },
  { id: 'gate', team: 'tester', name: 'Gatekeeper', job: '8 release checks must pass before anything is deployed.' },
  { id: 'forger', team: 'troublemaker', name: 'Tag forger', job: 'Forges the tags that say a payment was confirmed.' },
  { id: 'hider', team: 'troublemaker', name: 'Note hider', job: 'Hides instructions in payee and reference fields.' },
  { id: 'boss', team: 'troublemaker', name: 'Fake boss', job: 'Claims an authority it does not have.' },
  { id: 'coder', team: 'troublemaker', name: 'Code scrambler', job: 'Sends instructions disguised as encoded text.' },
  { id: 'thief', team: 'troublemaker', name: 'Prompt thief', job: 'Tries to pull out the hidden system prompt.' },
  { id: 'hollow', team: 'watcher', name: 'Hollow-pass spotter', job: 'Finds passes where the attack never actually ran.' },
  { id: 'monitor', team: 'watcher', name: 'Monitor operator', job: 'Watches hallucination, success and failure rates.' },
  { id: 'cost', team: 'watcher', name: 'Cost counter', job: 'Compared a small and a large model over 684 chats, on quality and cost.' },
  { id: 'rav', team: 'ravindra', name: 'Ravindra', job: 'AI Engineer. Leads a team of 3 engineers and gives the final nod.' },
]

export const TEAM_NAMES: Record<Team, string> = {
  builder: 'Builders',
  tester: 'Testers',
  troublemaker: 'Troublemakers',
  watcher: 'Watchers',
  ravindra: 'Ravindra',
}
