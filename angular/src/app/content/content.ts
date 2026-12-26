import type en from './en.json';
import type { Language } from './languages';

/** The name of a message, such as 'home.hero.greeting'. A misspelled or missing name stops the build. */
export type MessageKey = keyof typeof en;
/** One language file: every message in ICU MessageFormat. Every file has the same keys as the English one. */
export type Messages = Readonly<Record<MessageKey, string>>;

/** The messages with gaps, and the names of the gaps. The compiler asks for exactly these, and a test compares them with all language files. */
export const ARGUMENTS = {
  'home.hero.place.home': ['place'],
  'home.hero.place.distance': ['place', 'distance'],
  'home.hero.place.distanceOnly': ['distance'],
  'home.career.period': ['from', 'to'],
  'home.game.score.shot': ['number', 'result'],
  'home.game.result.next': ['result', 'number'],
  'home.game.end.score': ['count'],
  'home.game.end.summary': ['count', 'level', 'verdict'],
  'home.game.share.result': ['count', 'level'],
  'home.stores.syncing': ['count'],
  'home.stores.offline': ['count'],
  'home.hero.clock.time': ['time'],
  'home.hero.clock.spoken': ['time'],
  'home.hero.place.localTime': ['time'],
  'home.place.landmarks.hereIn': ['city'],
  'home.place.landmarks.drawing': ['place'],
  'home.place.drawTown.working': ['place'],
  'home.place.drawTown.unknown': ['place'],
  'home.place.drawTown.done': ['place'],
  'home.about.die.rolled': ['number'],
  'home.registry.back': ['line'],
  'home.registry.gone': ['line'],
  'home.method.selfCheck.attention': ['count'],
  'home.method.selfCheck.broken': ['what'],
  'home.method.selfCheck.healed': ['seconds'],
  'home.method.selfCheck.links.ok': ['count'],
  'home.method.selfCheck.links.bad': ['name', 'target'],
  'home.method.selfCheck.names.ok': ['count'],
  'home.method.selfCheck.names.bad': ['count'],
  'home.method.selfCheck.contrast.result': ['value'],
  'home.method.selfCheck.panels.ok': ['count'],
  'home.method.selfCheck.panels.bad': ['count'],
  'home.method.selfCheck.size.result': ['size'],
  'home.method.selfCheck.registry.bad': ['line'],
  'home.method.selfCheck.speed.result': ['rate'],
  'home.method.selfCheck.speed.light': ['rate'],
  'home.method.selfCheck.errors.bad': ['count'],
  'home.quests.count': ['count'],
  'home.quests.progress': ['count'],
  'home.quests.foundOne': ['count', 'name'],
  'home.quests.done': ['name'],
  'article.closedWorlds.intro.registry': ['resolve'],
  'article.closedWorlds.intro.contract.samples': ['resolve'],
  'article.closedWorlds.table.add': ['resolve'],
  'article.closedWorlds.table.result': ['callFour', 'callTwelve', 'notFound', 'lineNine', 'callNine'],
  'article.closedWorlds.openWorld.search': ['lineFour'],
  'article.closedWorlds.openWorld.cases.lineTable.add': ['lineTwelve', 'resolveLine'],
  'article.closedWorlds.openWorld.cases.lineTable.retire': ['lineNine', 'notFound'],
  'article.closedWorlds.ui.protocol': ['a2ui'],
  'article.closedWorlds.ui.agents': ['a2a', 'a2aExtension'],
  'article.closedWorlds.ui.result': ['resolveWidget', 'found', 'unknownWidget', 'notFound', 'invalidProps', 'invalid', 'lineStatus'],
  'article.closedWorlds.ui.twoTables': ['lineId', 'resolveLine'],
} as const satisfies Partial<Record<MessageKey, readonly string[]>>;
type Arguments = typeof ARGUMENTS;
type ArgumentName<Key extends MessageKey> = Key extends keyof Arguments ? Arguments[Key][number] : never;

/** What follows a key: nothing for a plain message, or one value for each of its gaps. */
export type ArgumentsOf<Key extends MessageKey, Value> = [ArgumentName<Key>] extends [never] ? readonly [] : readonly [values: Readonly<Record<ArgumentName<Key>, Value>>];
/** The name of a message without gaps. */
export type TextKey = Exclude<MessageKey, keyof Arguments>;

/** Each language is its own file, loaded only when a page in that language is built. */
export const CONTENT: Readonly<Record<Language, () => Promise<Messages>>> = {
  en: () => import('./en.json').then((m) => m.default),
  cs: () => import('./cs.json').then((m) => m.default),
  de: () => import('./de.json').then((m) => m.default),
  fr: () => import('./fr.json').then((m) => m.default),
  es: () => import('./es.json').then((m) => m.default),
  it: () => import('./it.json').then((m) => m.default),
  nl: () => import('./nl.json').then((m) => m.default),
  pl: () => import('./pl.json').then((m) => m.default),
  sk: () => import('./sk.json').then((m) => m.default),
  pt: () => import('./pt.json').then((m) => m.default),
  da: () => import('./da.json').then((m) => m.default),
  ja: () => import('./ja.json').then((m) => m.default),
};
