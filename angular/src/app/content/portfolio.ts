import type { TextKey } from './content';

/** The facts of the portfolio. Angular writes them into the page, and public/stage.js moves what is there. */
export interface Service { readonly name: TextKey; readonly fit: TextKey; readonly summary: TextKey; readonly results: readonly TextKey[]; readonly proof: TextKey; readonly seeId: string; readonly seeLabel: TextKey; readonly before: TextKey; readonly after: TextKey }
/** Years, without an end for a job of today. Older jobs name their field instead. */
export type Period = { readonly from: string; readonly to?: string } | { readonly field: TextKey };
/** The big number of a job. One with a word in it is a message. */
export type Figure = { readonly value: string } | { readonly key: TextKey };
export interface Job { readonly company: string; readonly role: TextKey; readonly period: Period; readonly figure?: Figure; readonly figureText?: TextKey; readonly motto?: TextKey; readonly points: readonly { readonly lead?: TextKey; readonly text: TextKey }[]; readonly skills: readonly Skill[] }
/** Said by real people, so these stay in the language they were written in. */
export interface Quote { readonly person: string; readonly role: string; readonly highlight: string; readonly full: string }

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
  {
    "person": "Jan Macek",
    "role": "Vice President, Workday. Same team",
    "highlight": "his exceptional drive and architectural vision make him a standout engineer",
    "full": "I had the pleasure collaborating with Tom, and his exceptional drive and architectural vision make him a standout engineer. Rather than just focusing on isolated features, he consistently takes ownership of the big picture, turning brilliant ideas into high-impact platform realities. He spearheaded critical foundational work while also stepping in to rescue and lead complex, cross-team initiatives like our People Analytics i18n rollout and Admin Central UI architecture. What sets Tom apart is his deep understanding of the analytical product domain combined with a fearless curiosity; he never hesitates to ask tough questions and dig deeper to find the right solution. Any organization looking for a Staff Frontend or UI Architect who delivers at scale would be lucky to have him."
  },
  {
    "person": "Jakub Sedlacek",
    "role": "Software Engineer, Bühler Group. Same team",
    "highlight": "one of the most creative and fast adapting colleagues I had the luck working with",
    "full": "Tom is one of the most creative and fast adapting colleagues I had the luck working with. From discussing architectural concepts and choices to implementation, he is capable to easily keep up with changing requirements and specifications in his design, while still having enough foresight to put an optimization here and process convenience there."
  },
  {
    "person": "Eric Viazmensky",
    "role": "Building engineers, building products. Cross-team",
    "highlight": "He has an uncanny ability to read through code and understand the strengths and weaknesses of it.",
    "full": "To put it simply, Tom is an excellent problem solver. He has an uncanny ability to read through code and understand the strengths and weaknesses of it. He is excellent at balancing the need for best practices with the need to produce working code — pragmatic enough to understand that sometimes ‘good enough’ is better than perfect."
  },
  {
    "person": "Julián Cárdenas González",
    "role": "Full-Stack Engineer, Deel. Tom was his senior",
    "highlight": "provides solutions which are clever, clean and on time",
    "full": "Tom is a great developer and a great team lead. Always keen to help, great problem solver, and remarkable coding skills. Passionate about his job, provides solutions which are clever, clean and on time."
  },
  {
    "person": "Ján Pavlík",
    "role": "AI Product Designer, Česká spořitelna. Same team",
    "highlight": "He brought new perspective to Bühler and was truly amazing to work with.",
    "full": "Tom was an outstanding colleague of mine. He brought new perspective to Bühler and was truly amazing to work with. If you are looking not only for an amazing developer but a great person — or DnD player — Tom is the right person :)"
  },
  {
    "person": "Deniz Mehmed",
    "role": "Frontend Engineer, Intruder. Tom was his team lead",
    "highlight": "always willing to help, mentoring with tips, leaving nice and constructive tips in the pull requests",
    "full": "I had Tom as team leader and he did that job very well — always willing to help, mentoring with tips, leaving nice and constructive tips in the pull requests. Very glad I got to work with him."
  },
  {
    "person": "Padraig Loughlin",
    "role": "Lecturer in Computing, IT Carlow (ret.). Mentor",
    "highlight": "a combination of technical ability and great social skills",
    "full": "Tom has a combination of technical ability and great social skills. He will fit in anywhere and with any other team members."
  }
];
