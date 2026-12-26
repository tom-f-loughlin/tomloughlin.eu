import type { TextKey } from './content';

/** The facts of the portfolio. Angular writes them into the page, and public/stage.js moves what is there. */
export interface Service { readonly name: TextKey; readonly fit: TextKey; readonly summary: TextKey; readonly results: readonly TextKey[]; readonly proof: TextKey; readonly seeId: string; readonly seeLabel: TextKey; readonly before: TextKey; readonly after: TextKey }
/** Years, without an end for a job of today. Older jobs name their field instead. */
export type Period = { readonly from: string; readonly to?: string } | { readonly field: TextKey };
/** The big number of a job. One with a word in it is a message. */
export type Figure = { readonly value: string } | { readonly key: TextKey };
export interface Job { readonly company: string; readonly role: TextKey; readonly period: Period; readonly figure?: Figure; readonly figureText?: TextKey; readonly motto?: TextKey; readonly points: readonly { readonly lead?: TextKey; readonly text: TextKey }[]; readonly skills: readonly Skill[] }
/** Said by real people. The English is word for word theirs, and the page says when it shows a translation. The best words of `full` are bold. */
export interface Quote { readonly person: string; readonly role: TextKey; readonly short: TextKey; readonly full: TextKey }

export const SKILLS = [
  "Angular",
  "RxJS",
  "Offline sync",
  "Typed contracts",
  "Performance",
  "Privacy",
  "Mobile",
  "Agent tooling",
  "Leadership"
] as const;
export type Skill = (typeof SKILLS)[number];
/** Skills that have a word in each language. Angular and RxJS are names. */
export const SKILL_TEXT: Readonly<Partial<Record<Skill, TextKey>>> = {
  'Offline sync': 'home.career.skill.offlineSync', 'Typed contracts': 'home.career.skill.typedContracts', 'Performance': 'home.career.skill.performance', 'Privacy': 'home.career.skill.privacy',
  'Mobile': 'home.career.skill.mobile', 'Agent tooling': 'home.career.skill.agentTooling', 'Leadership': 'home.career.skill.leadership',
};

export const SERVICES: readonly Service[] = [
  {
    "name": "home.services.audit.name",
    "fit": "home.services.audit.fit",
    "summary": "home.services.audit.summary",
    "results": [
      "home.services.audit.result.findings",
      "home.services.audit.result.sequence",
      "home.services.audit.result.actions"
    ],
    "proof": "home.services.audit.proof",
    "seeId": "r3",
    "seeLabel": "home.services.audit.seeRole",
    "before": "home.services.audit.before",
    "after": "home.services.audit.after"
  },
  {
    "name": "home.services.modernization.name",
    "fit": "home.services.modernization.fit",
    "summary": "home.services.modernization.summary",
    "results": [
      "home.services.modernization.result.migration",
      "home.services.modernization.result.boundaries",
      "home.services.modernization.result.measurements"
    ],
    "proof": "home.services.modernization.proof",
    "seeId": "tab2",
    "seeLabel": "home.services.modernization.seeRole",
    "before": "home.services.modernization.before",
    "after": "home.services.modernization.after"
  },
  {
    "name": "home.services.leadership.name",
    "fit": "home.services.leadership.fit",
    "summary": "home.services.leadership.summary",
    "results": [
      "home.services.leadership.result.direction",
      "home.services.leadership.result.records",
      "home.services.leadership.result.coaching"
    ],
    "proof": "home.services.leadership.proof",
    "seeId": "r5",
    "seeLabel": "home.services.leadership.seeRole",
    "before": "home.services.leadership.before",
    "after": "home.services.leadership.after"
  },
  {
    "name": "home.services.agentReady.name",
    "fit": "home.services.agentReady.fit",
    "summary": "home.services.agentReady.summary",
    "results": [
      "home.services.agentReady.result.contracts",
      "home.services.agentReady.result.verification",
      "home.services.agentReady.result.adoption"
    ],
    "proof": "home.services.agentReady.proof",
    "seeId": "r0",
    "seeLabel": "home.services.agentReady.seeRole",
    "before": "home.services.agentReady.before",
    "after": "home.services.agentReady.after"
  }
];

export const JOBS: readonly Job[] = [
  {
    "company": "Workday",
    "role": "home.career.workday.role",
    "period": { "from": "2022" },
    "figure": { "key": "home.career.workday.figure.value" },
    "figureText": "home.career.workday.figure.text",
    "points": [
      {
        "lead": "home.career.workday.library.title",
        "text": "home.career.workday.library.text"
      },
      {
        "lead": "home.career.workday.adapter.title",
        "text": "home.career.workday.adapter.text"
      },
      {
        "lead": "home.career.workday.cards.title",
        "text": "home.career.workday.cards.text"
      },
      {
        "lead": "home.career.workday.localization.title",
        "text": "home.career.workday.localization.text"
      },
      {
        "lead": "home.career.workday.foundations.title",
        "text": "home.career.workday.foundations.text"
      }
    ],
    "skills": [
      "Typed contracts",
      "Performance",
      "Agent tooling",
      "Leadership"
    ]
  },
  {
    "company": "Hysch",
    "role": "home.career.hysch.role",
    "period": { "from": "2023" },
    "motto": "home.career.hysch.motto",
    "points": [
      {
        "text": "home.career.hysch.platform"
      },
      {
        "text": "home.career.hysch.mobile"
      }
    ],
    "skills": [
      "Privacy",
      "Mobile"
    ]
  },
  {
    "company": "Bühler Group",
    "role": "home.career.buhler.role",
    "period": { "from": "2020", "to": "2022" },
    "figure": { "value": "+45%" },
    "figureText": "home.career.buhler.figure.text",
    "points": [
      {
        "text": "home.career.buhler.contract"
      },
      {
        "text": "home.career.buhler.interfaces"
      },
      {
        "text": "home.career.buhler.console"
      }
    ],
    "skills": [
      "Angular",
      "Typed contracts",
      "Performance"
    ]
  },
  {
    "company": "Casenet",
    "role": "home.career.casenet.role",
    "period": { "from": "2019", "to": "2020" },
    "figure": { "value": "+25%" },
    "figureText": "home.career.casenet.figure.text",
    "points": [
      {
        "text": "home.career.casenet.technicalLead"
      },
      {
        "text": "home.career.casenet.leadershipGap"
      }
    ],
    "skills": [
      "Angular",
      "RxJS",
      "Performance",
      "Leadership"
    ]
  },
  {
    "company": "Kingfisher",
    "role": "home.career.kingfisher.role",
    "period": { "field": "home.work.tab.retail" },
    "figure": { "value": "300+" },
    "figureText": "home.career.kingfisher.figure.text",
    "points": [
      {
        "text": "home.career.kingfisher.applications"
      },
      {
        "text": "home.career.kingfisher.backgroundSync"
      }
    ],
    "skills": [
      "Angular",
      "Offline sync"
    ]
  },
  {
    "company": "Jumpshot",
    "role": "home.career.jumpshot.role",
    "period": { "field": "home.career.jumpshot.field" },
    "figure": { "value": "4 → 14" },
    "figureText": "home.career.jumpshot.figure.text",
    "points": [
      {
        "text": "home.career.jumpshot.hydration"
      },
      {
        "text": "home.career.jumpshot.validation"
      }
    ],
    "skills": [
      "RxJS"
    ]
  }
];

/** How old code becomes ready for AI, shown under the first job. */
export const FLOW: readonly { readonly name: TextKey; readonly text: TextKey }[] = [
  {
    "name": "home.career.flow.legacy.title",
    "text": "home.career.flow.legacy.text"
  },
  {
    "name": "home.career.flow.adapter.title",
    "text": "home.career.flow.adapter.text"
  },
  {
    "name": "home.career.flow.schema.title",
    "text": "home.career.flow.schema.text"
  },
  {
    "name": "home.career.flow.cards.title",
    "text": "home.career.flow.cards.text"
  }
];

export const QUOTES: readonly Quote[] = [
  { "person": "Jan Macek", "role": "home.words.macek.role", "short": "home.words.macek.short", "full": "home.words.macek.full" },
  { "person": "Jakub Sedlacek", "role": "home.words.sedlacek.role", "short": "home.words.sedlacek.short", "full": "home.words.sedlacek.full" },
  { "person": "Eric Viazmensky", "role": "home.words.viazmensky.role", "short": "home.words.viazmensky.short", "full": "home.words.viazmensky.full" },
  { "person": "Julián Cárdenas González", "role": "home.words.cardenas.role", "short": "home.words.cardenas.short", "full": "home.words.cardenas.full" },
  { "person": "Ján Pavlík", "role": "home.words.pavlik.role", "short": "home.words.pavlik.short", "full": "home.words.pavlik.full" },
  { "person": "Deniz Mehmed", "role": "home.words.mehmed.role", "short": "home.words.mehmed.short", "full": "home.words.mehmed.full" },
  { "person": "Padraig Loughlin", "role": "home.words.loughlin.role", "short": "home.words.loughlin.short", "full": "home.words.loughlin.full" },
];
