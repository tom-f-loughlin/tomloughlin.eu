/** What is the same in every language: the order of the article, its code and links. The words are in the language files. */
import type { ArgumentsOf, MessageKey, TextKey } from './content';

/** What stands in a gap of a sentence: a piece of code or a link. */
export type Slot = { readonly code: string } | { readonly link: string; readonly label: string };
/** A sentence and what stands in its gaps, by name. */
export interface Line { readonly text: MessageKey; readonly slots: Readonly<Record<string, Slot>> }
/** What each kind of block holds: `Text` is plain and `Rich` can hold bold words, code and links. A new kind starts here. It also needs a function in FILL and a case in article-page.html. */
interface Blocks<Text, Rich> {
  readonly paragraph: { readonly text: Rich };
  readonly heading: { readonly text: Text };
  readonly quote: { readonly text: Rich };
  readonly list: { readonly items: readonly Rich[] };
  readonly code: { readonly language: string; readonly code: string };
  readonly table: { readonly head: readonly Text[]; readonly rows: readonly { readonly name: Text; readonly cells: readonly Rich[] }[] };
}
export type BlockKind = keyof Blocks<unknown, unknown>;
/** Any block, or with a `Kind` only the blocks of that kind. */
export type Block<Text, Rich, Kind extends BlockKind = BlockKind> = { [K in Kind]: { readonly kind: K } & Blocks<Text, Rich>[K] }[Kind];
/** A block as it is written here: names of messages, not yet words. */
export type SourceBlock<Kind extends BlockKind = BlockKind> = Block<TextKey, Line, Kind>;

const code = (value: string): Slot => ({ code: value });
/** A missing or misspelled gap stops the build. */
const line = <Key extends MessageKey>(text: Key, ...[slots]: ArgumentsOf<Key, Slot>): Line => ({ text, slots: slots ?? {} });
const p = <Key extends MessageKey>(text: Key, ...slots: ArgumentsOf<Key, Slot>): SourceBlock => ({ kind: 'paragraph', text: line(text, ...slots) });
const h = (text: TextKey): SourceBlock => ({ kind: 'heading', text });
const sample = (language: string, value: string): SourceBlock => ({ kind: 'code', language, code: value });

const BLOCKS: readonly SourceBlock[] = [
  p('article.closedWorlds.intro.thesis'), p('article.closedWorlds.intro.selection'), p('article.closedWorlds.intro.registry', { resolve: code('resolve') }), p('article.closedWorlds.intro.rule'), p('article.closedWorlds.intro.contract.lead'),
  { kind: 'list', items: [line('article.closedWorlds.intro.contract.identity'), line('article.closedWorlds.intro.contract.shape'), line('article.closedWorlds.intro.contract.authority'), line('article.closedWorlds.intro.contract.time'), line('article.closedWorlds.intro.contract.effect')] },
  p('article.closedWorlds.intro.contract.samples', { resolve: code('resolve') }), p('article.closedWorlds.intro.modelSide'),
  h('article.closedWorlds.table.title'), p('article.closedWorlds.table.origin'), p('article.closedWorlds.table.add', { resolve: code('resolve') }), p('article.closedWorlds.table.retire'), p('article.closedWorlds.table.samples'),
  sample('ts', `type LineRow = {
  key: 'LINE_4' | 'LINE_9'
  version: number
  state: 'running' | 'stopped'
}

const lines: Record<LineRow['key'], LineRow> = {
  LINE_4: { key: 'LINE_4', version: 3, state: 'running' },
  LINE_9: { key: 'LINE_9', version: 1, state: 'stopped' },
}`),
  p('article.closedWorlds.table.lookup'),
  sample('ts', `function resolveLine(key: string) {
  const row = lines[key as LineRow['key']]
  if (!row) return { status: 'not_found' as const, key }
  return { status: 'found' as const, row, version: row.version }
}`),
  p('article.closedWorlds.table.result', { callFour: code(`resolveLine('LINE_4')`), callTwelve: code(`resolveLine('LINE_12')`), notFound: code('not_found'), lineNine: code('LINE_9'), callNine: code(`resolveLine('LINE_9')`) }),
  h('article.closedWorlds.openWorld.title'), p('article.closedWorlds.openWorld.problem'), p('article.closedWorlds.openWorld.misses'),
  sample('tsx', `// A row in the table. This is the entry.
const line = resolveLine('LINE_4')

// Looks like configuration. It is a trace switch. Do not retire it.
const DEBUG_TRACE_FLAGS = { verbose: false, spans: false }

// Was LINE_4. The key was read upstream and only a boolean was passed on.
function LinePanel({ isLineLive = false }: { isLineLive?: boolean }) {
  return isLineLive ? <Running /> : <Stopped />
}`),
  p('article.closedWorlds.openWorld.search', { lineFour: code('LINE_4') }), p('article.closedWorlds.openWorld.skill'),
  { kind: 'table', head: ['article.closedWorlds.openWorld.cases.column.case', 'article.closedWorlds.openWorld.cases.column.add', 'article.closedWorlds.openWorld.cases.column.retire'], rows: [
    { name: 'article.closedWorlds.openWorld.cases.lineTable.name', cells: [line('article.closedWorlds.openWorld.cases.lineTable.add', { lineTwelve: code('LINE_12'), resolveLine: code('resolveLine') }), line('article.closedWorlds.openWorld.cases.lineTable.retire', { lineNine: code('LINE_9'), notFound: code('not_found') })] },
    { name: 'article.closedWorlds.openWorld.cases.toggleSkill.name', cells: [line('article.closedWorlds.openWorld.cases.toggleSkill.add'), line('article.closedWorlds.openWorld.cases.toggleSkill.retire')] },
    { name: 'article.closedWorlds.openWorld.cases.noLookup.name', cells: [line('article.closedWorlds.openWorld.cases.noLookup.add'), line('article.closedWorlds.openWorld.cases.noLookup.retire')] },
  ] },
  h('article.closedWorlds.ui.title'),
  p('article.closedWorlds.ui.protocol', { a2ui: { link: 'https://a2ui.org/introduction/what-is-a2ui/', label: 'A2UI' } }),
  p('article.closedWorlds.ui.agents', { a2a: { link: 'https://github.com/google/A2A/blob/7b900e77/docs/specification.md', label: 'A2A' }, a2aExtension: { link: 'https://a2ui.org/specification/v1.0-a2ui-extension-specification/', label: 'A2UI A2A extension' } }),
  p('article.closedWorlds.ui.placeholder'), p('article.closedWorlds.ui.sketch'),
  sample('tsx', `type LineStatusProps = { lineId: string; state: 'running' | 'stopped' }

export function LineStatus({ lineId, state }: LineStatusProps) {
  return (
    <p>
      {lineId}: {state}
    </p>
  )
}`),
  sample('ts', `export const widgets = {
  LineStatus: {
    version: 1,
    props: z.object({
      lineId: z.string(),
      state: z.enum(['running', 'stopped']),
    }),
    render: LineStatus,
  },
} as const

type WidgetId = keyof typeof widgets
type WidgetRef = { id: string; props: unknown }

export function resolveWidget(ref: WidgetRef) {
  const row = widgets[ref.id as WidgetId]
  if (!row) return { status: 'not_found' as const, id: ref.id }

  const parsed = row.props.safeParse(ref.props)
  if (!parsed.success) return { status: 'invalid' as const, id: ref.id }

  return {
    status: 'found' as const,
    version: row.version,
    render: () => row.render(parsed.data),
  }
}`),
  sample('json', `{ "id": "LineStatus", "props": { "lineId": "LINE_4", "state": "running" } }`),
  p('article.closedWorlds.ui.result', { resolveWidget: code('resolveWidget'), found: code('found'), unknownWidget: code('{ "id": "SuperLineStatus", ... }'), notFound: code('not_found'), invalidProps: code('{ "id": "LineStatus", "props": { "lineId": "LINE_4", "state": "maybe" } }'), invalid: code('invalid'), lineStatus: code('LineStatus') }),
  p('article.closedWorlds.ui.twoTables', { lineId: code('lineId'), resolveLine: code('resolveLine') }), p('article.closedWorlds.ui.limits'),
  h('article.closedWorlds.conclusion.title'), p('article.closedWorlds.conclusion.rule'), { kind: 'quote', text: line('article.closedWorlds.conclusion.thesis') },
];

export const ARTICLE = {
  slug: 'ai-needs-closed-worlds', published: '2026-10-09',
  tags: ['article.closedWorlds.tag.aiAgents', 'article.closedWorlds.tag.registries', 'article.closedWorlds.tag.a2ui', 'article.closedWorlds.tag.uiArchitecture'],
  blocks: BLOCKS,
} as const satisfies { slug: string; published: string; tags: readonly TextKey[]; blocks: readonly SourceBlock[] };
