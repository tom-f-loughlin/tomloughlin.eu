/** What is the same in every language: the order of the article, its code and links. The words are in the language files. */

/** What {0}, {1} … stand for in a sentence: a piece of code or a link. */
export type Slot = { readonly code: string } | { readonly link: string; readonly label: string };
/** `text` is the line number in `article.texts`. */
export type Block =
  | { readonly kind: 'paragraph' | 'heading' | 'quote'; readonly text: number; readonly slots?: readonly Slot[] }
  | { readonly kind: 'list'; readonly items: readonly number[] }
  | { readonly kind: 'code'; readonly language: string; readonly code: string }
  | { readonly kind: 'table'; readonly head: readonly number[]; readonly rows: readonly (readonly Cell[])[] };
export interface Cell { readonly text: number; readonly slots?: readonly Slot[] }

const code = (value: string): Slot => ({ code: value });
const p = (text: number, ...slots: Slot[]): Block => ({ kind: 'paragraph', text, slots });
const h = (text: number): Block => ({ kind: 'heading', text });
const sample = (language: string, value: string): Block => ({ kind: 'code', language, code: value });

export const ARTICLE = {
  slug: 'ai-needs-closed-worlds',
  published: '2026-10-09',
  blocks: [
    p(0), p(1), p(2, code('resolve')), p(3), p(4),
    { kind: 'list', items: [5, 6, 7, 8, 9] },
    p(10, code('resolve')), p(11),
    h(12), p(13), p(14, code('resolve')), p(15), p(16),
    sample('ts', `type LineRow = {
  key: 'LINE_4' | 'LINE_9'
  version: number
  state: 'running' | 'stopped'
}

const lines: Record<LineRow['key'], LineRow> = {
  LINE_4: { key: 'LINE_4', version: 3, state: 'running' },
  LINE_9: { key: 'LINE_9', version: 1, state: 'stopped' },
}`),
    p(17),
    sample('ts', `function resolveLine(key: string) {
  const row = lines[key as LineRow['key']]
  if (!row) return { status: 'not_found' as const, key }
  return { status: 'found' as const, row, version: row.version }
}`),
    p(18, code(`resolveLine('LINE_4')`), code(`resolveLine('LINE_12')`), code('not_found'), code('LINE_9'), code(`resolveLine('LINE_9')`), code('not_found')),
    h(19), p(20), p(21),
    sample('tsx', `// A row in the table. This is the entry.
const line = resolveLine('LINE_4')

// Looks like configuration. It is a trace switch. Do not retire it.
const DEBUG_TRACE_FLAGS = { verbose: false, spans: false }

// Was LINE_4. The key was read upstream and only a boolean was passed on.
function LinePanel({ isLineLive = false }: { isLineLive?: boolean }) {
  return isLineLive ? <Running /> : <Stopped />
}`),
    p(22, code('LINE_4')), p(23),
    { kind: 'table', head: [24, 25, 26], rows: [
      [{ text: 27 }, { text: 28, slots: [code('LINE_12'), code('resolveLine')] }, { text: 29, slots: [code('LINE_9'), code('not_found')] }],
      [{ text: 30 }, { text: 31 }, { text: 32 }],
      [{ text: 33 }, { text: 34 }, { text: 35 }],
    ] },
    h(36),
    p(37, { link: 'https://a2ui.org/introduction/what-is-a2ui/', label: 'A2UI' }),
    p(38, { link: 'https://github.com/google/A2A/blob/7b900e77/docs/specification.md', label: 'A2A' }, { link: 'https://a2ui.org/specification/v1.0-a2ui-extension-specification/', label: 'A2UI A2A extension' }),
    p(39), p(40),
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
    p(41, code('resolveWidget'), code('found'), code('{ "id": "SuperLineStatus", ... }'), code('not_found'), code('{ "id": "LineStatus", "props": { "lineId": "LINE_4", "state": "maybe" } }'), code('invalid'), code('LineStatus'), code('not_found')),
    p(42, code('lineId'), code('resolveLine')), p(43),
    h(44), p(45), { kind: 'quote', text: 46 },
  ] satisfies readonly Block[] as readonly Block[],
} as const;
