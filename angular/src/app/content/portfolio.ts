import type { TextKey } from './content';

/** The facts of the portfolio. Angular renders them, and the stage script animates the same data. */
export interface Service { readonly name: TextKey; readonly fit: TextKey; readonly summary: TextKey; readonly results: readonly TextKey[]; readonly proof: TextKey; readonly seeId: string; readonly seeLabel: TextKey; readonly before: TextKey; readonly after: TextKey }
export interface Job { readonly company: string; readonly role: TextKey; readonly period: string; readonly figure?: string; readonly figureText?: TextKey; readonly motto?: TextKey; readonly points: readonly { readonly lead?: TextKey; readonly text: TextKey }[]; readonly skills: readonly Skill[] }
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

export const SERVICES: readonly Service[] = [
  {
    "name": "UI architecture audit",
    "fit": "Best fit: teams inheriting a large frontend or planning a high-risk change.",
    "summary": "A focused review of boundaries, state, routing, rendering, accessibility and delivery risks.",
    "results": [
      "Prioritized architecture findings",
      "Modernization sequence with trade-offs",
      "Concrete performance and maintainability actions"
    ],
    "proof": "At Casenet I stepped in during a direction gap on a US-wide healthcare suite.",
    "seeId": "r3",
    "seeLabel": "See the Casenet role",
    "before": "Everything depends on everything.",
    "after": "Clear boundaries, few crossings."
  },
  {
    "name": "UI modernization",
    "fit": "Best fit: mature products with legacy patterns, slow screens or brittle state.",
    "summary": "Hands-on work that improves architecture and performance without stopping product delivery.",
    "results": [
      "Incremental migration plan for long-lived Angular products",
      "Signals and RxJS boundaries that remain understandable",
      "Measured rendering and bundle improvements"
    ],
    "proof": "+25% state-store throughput in healthcare, +45% rendering at Bühler, as reported.",
    "seeId": "tab2",
    "seeLabel": "See the healthcare case",
    "before": "One change redraws every component.",
    "after": "One change redraws one path."
  },
  {
    "name": "Technical delivery leadership",
    "fit": "Best fit: teams facing an architecture gap, a critical launch or rapid growth.",
    "summary": "Short-term senior technical leadership for difficult phases, from discovery through a stable handover.",
    "results": [
      "Clear technical direction",
      "Decision records and reusable patterns",
      "Coaching that leaves the team stronger"
    ],
    "proof": "At Jumpshot the team grew from 4 to 14 and shipped three products in six months.",
    "seeId": "r5",
    "seeLabel": "See the Jumpshot role",
    "before": "Good people, many directions.",
    "after": "Same people, one direction."
  },
  {
    "name": "Agent-ready UI architecture",
    "fit": "Best fit: teams adding generative UI, or modernizing without a rewrite.",
    "summary": "Component contracts, catalogs and delivery rules that let agents implement inside a system the team can still own.",
    "results": [
      "Interaction and data contracts",
      "A verification loop for agent-written changes",
      "An adoption path the team can run"
    ],
    "proof": "At Workday I built an AI-first component library and an A2UI adapter in about three weeks. The team had planned roughly a quarter for it.",
    "seeId": "r0",
    "seeLabel": "See the Workday role",
    "before": "Agents touch anything they like.",
    "after": "Agents work inside the contract."
  }
];

export const JOBS: readonly Job[] = [
  {
    "company": "Workday",
    "role": "Software Engineer",
    "period": "2022 to now",
    "figure": "~3 weeks",
    "figureText": "to deliver roughly what the team had planned for a quarter.",
    "points": [
      {
        "lead": "An AI-first component library.",
        "text": "I built the UI library and the schema behind it. AI can compose screens from it, and only from parts the contract allows."
      },
      {
        "lead": "An A2UI adapter.",
        "text": "It converts legacy UI code into A2UI-ready components, so older screens can be prompted by AI without a rewrite."
      },
      {
        "lead": "A skill that builds the cards.",
        "text": "It creates card instances, links them to connectors such as Jira and Confluence, cross-references the two, then connects the APIs."
      },
      {
        "lead": "Localization, finished.",
        "text": "I took People Analytics localization from a stalled program to completion across 62 merged pull requests."
      },
      {
        "lead": "Faster foundations.",
        "text": "I extracted shared Drive, HTTP client and query-builder libraries. SWC and pnpm made transpilation 10–20× faster."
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
    "role": "Co-founder and UI Architect",
    "period": "2023 to now",
    "motto": "Privacy-first, by design.",
    "points": [
      {
        "text": "I architect a privacy-focused platform for high-security environments."
      },
      {
        "text": "The mobile experience is secure, cross-platform and centred on data sovereignty."
      }
    ],
    "skills": [
      "Privacy",
      "Mobile"
    ]
  },
  {
    "company": "Bühler Group",
    "role": "Senior Front-End Engineer, R&D",
    "period": "2020 to 2022",
    "figure": "+45%",
    "figureText": "rendering gain from a custom Vanilla JS reactivity layer.",
    "points": [
      {
        "text": "Built a binary-to-UI contract over .NET interop for 35,000+ machine configurations."
      },
      {
        "text": "Built and evolved Angular interfaces for global industrial systems."
      },
      {
        "text": "Designed a hardware debug console that made R&D troubleshooting faster."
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
    "role": "Team Lead, Senior Front-End",
    "period": "2019 to 2020",
    "figure": "+25%",
    "figureText": "performance from overhauling complex RxJS state-store streams.",
    "points": [
      {
        "text": "Technical lead for modern Angular work across a US-wide healthcare suite."
      },
      {
        "text": "Stepped into leadership during a direction gap."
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
    "role": "UI Engineer",
    "period": "Retail",
    "figure": "300+",
    "figureText": "stores running offline-first tools, synced by Web Workers.",
    "points": [
      {
        "text": "Built Angular applications for retail teams across B&Q and Screwfix."
      },
      {
        "text": "Kept shop-floor work responsive while data synced in the background."
      }
    ],
    "skills": [
      "Angular",
      "Offline sync"
    ]
  },
  {
    "company": "Jumpshot",
    "role": "Software Engineer",
    "period": "Data",
    "figure": "4 → 14",
    "figureText": "engineers as the team grew, with three applications shipped in six months.",
    "points": [
      {
        "text": "RxJS state hydration across all three products."
      },
      {
        "text": "Worked on validation at 0.5M daily clickstreams."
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
    "name": "Legacy UI",
    "text": "Code that AI cannot read or reuse."
  },
  {
    "name": "A2UI adapter",
    "text": "Turns it into components with a contract."
  },
  {
    "name": "Schema and library",
    "text": "AI composes cards from known parts."
  },
  {
    "name": "Live cards",
    "text": "Linked to Jira, Confluence and the APIs."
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
