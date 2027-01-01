/** Shared, deterministic view model. Rendering a graph never grants reading or discovery rights. */
export interface StoryPerson { id: string; name: string; color: string; note?: string }
export interface StoryFragment {
  id: string; title: string; date: string; sortKey: string; people: string[];
  kind: 'card' | 'event' | 'direction'; status?: string; description?: string
}
export interface StoryPoint { id: string; x: number; y: number; person?: StoryPerson; fragment?: StoryFragment }
export interface StoryLine { id: string; source: string; target: string; shared: boolean }
export interface StoryLayout { points: StoryPoint[]; lines: StoryLine[] }
/** Saved author order tolerates deletions, new characters and stale / duplicate IDs. */
export function reconcileOrder(saved: readonly string[], available: readonly string[]): string[] {
  const valid = new Set(available)
  return [...new Set([...saved, ...available])].filter(id => valid.has(id))
}
/** Discovery history is independent of the player's subsequently reordered draw pool. */
export function discoveryOrder(routes: string[], discoveries?: Record<string, { at: string } | undefined>): string[] {
  return [...new Set([...routes,...Object.keys(discoveries||{})])].map((id, i) => ({ id, i, at: discoveries?.[id]?.at }))
    .sort((a, b) => a.at && b.at ? a.at.localeCompare(b.at) || a.i - b.i : a.at ? -1 : b.at ? 1 : a.i - b.i).map(x => x.id)
}
/** One canonical node per fragment. Shared fragments merge the participants' chronological paths. */
export function storyLayout(people: StoryPerson[], fragments: StoryFragment[], mode: 'tree' | 'web'): StoryLayout {
  const ids = new Set(people.map(p => p.id))
  const rows = [...new Map(fragments.map(f => [f.id, { ...f, people: [...new Set(f.people)].filter(id => ids.has(id)) }])).values()]
    .filter(f => f.people.length).sort((a, b) => a.sortKey.localeCompare(b.sortKey) || a.id.localeCompare(b.id))
  const points: StoryPoint[] = [], lines: StoryLine[] = []
  if (mode === 'web') {
    const shared = rows.filter(f => f.people.length > 1)
    const cols = Math.max(1, Math.ceil(Math.sqrt(shared.length))), rowCount = Math.ceil(shared.length / cols)
    const rx = Math.max(420, cols * 125 + 160), ry = Math.max(270, rowCount * 48 + 160)
    people.forEach((person, i) => {
      const a = -Math.PI / 2 + i * Math.PI * 2 / Math.max(1, people.length)
      points.push({ id: 'person:' + person.id, x: Math.cos(a) * rx, y: Math.sin(a) * ry, person })
    })
    shared.forEach((fragment, i) => {
      // Label-aware inner grid prevents overlap; characters form the surrounding ring.
      points.push({ id: fragment.id, x: ((i % cols) - (cols - 1) / 2) * 250, y: (Math.floor(i / cols) - (rowCount - 1) / 2) * 96, fragment })
      fragment.people.forEach(id => lines.push({ id: id + '>' + fragment.id, source: 'person:' + id, target: fragment.id, shared: true }))
    })
    return { points, lines }
  }
  const nextRow = people.map(() => 0), last = new Map<string, string>()
  people.forEach((person, i) => { const id = 'person:' + person.id; points.push({ id, x: i * 280, y: 0, person }); last.set(person.id, id) })
  rows.forEach(fragment => {
    const cols = fragment.people.map(id => people.findIndex(p => p.id === id))
    const lo = Math.min(...cols), hi = Math.max(...cols)
    // Reserve the entire shared span so an unrelated middle lane cannot collide with its label.
    const row = Math.max(...nextRow.slice(lo, hi + 1))
    points.push({ id: fragment.id, x: (lo + hi) / 2 * 280, y: 100 + row * 96, fragment })
    for (let i = lo; i <= hi; i++) nextRow[i] = row + 1
    fragment.people.forEach(id => {
      lines.push({ id: id + '>' + fragment.id, source: last.get(id)!, target: fragment.id, shared: fragment.people.length > 1 })
      last.set(id, fragment.id)
    })
  })
  return { points, lines }
}
