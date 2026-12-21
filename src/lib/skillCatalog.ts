/**
 * Canonical skills content. Groups are the five sections of the interactive
 * skills universe; nothing here claims a proficiency percentage.
 */

export type SkillSeed = {
  name: string;
  group: string;
  tier: "core" | "familiar" | "learning";
  summary: string;
  usage: string;
  related: string[];
  relatedProjects: string[];
};

export const skillSections = [
  {
    group: "Frontend Engineering",
    number: "01",
    summary:
      "The browser layer: semantic structure, layout systems, typed React applications and the motion that connects them.",
  },
  {
    group: "Backend Engineering",
    number: "02",
    summary:
      "The server layer: request handling, APIs, sessions and the application logic that keeps a product consistent.",
  },
  {
    group: "Database Systems",
    number: "03",
    summary:
      "Persistence: document and relational stores, schemas, relationships and the query shapes behind a feature.",
  },
  {
    group: "Blockchain Development",
    number: "04",
    summary:
      "Currently studying the contract layer: Solidity, Foundry test workflows and how on-chain state reaches a web client.",
  },
  {
    group: "Development Tools",
    number: "05",
    summary:
      "The working environment: version control, the editor, API inspection and the habits that keep a codebase reviewable.",
  },
] as const;

export const skillCatalog: SkillSeed[] = [
  /* 01 — Frontend Engineering ------------------------------------------------ */
  {
    name: "HTML5",
    group: "Frontend Engineering",
    tier: "core",
    summary:
      "Semantic document structure — landmarks, headings, forms and the accessibility tree that everything else is built on.",
    usage:
      "Every page starts here: meaningful landmarks, labelled controls and content that still reads correctly without JavaScript.",
    related: ["CSS3", "JavaScript", "React"],
    relatedProjects: ["aerotrip", "luxury-stay", "nexora"],
  },
  {
    name: "CSS3",
    group: "Frontend Engineering",
    tier: "core",
    summary:
      "Layout, typography and responsive composition using Grid, Flexbox, custom properties and container-aware sizing.",
    usage:
      "Used to art-direct each interface: fluid type scales, intentional breakpoints and surfaces that never overflow on mobile.",
    related: ["HTML5", "Tailwind CSS", "Responsive Design"],
    relatedProjects: ["luxora-watches", "luxury-stay", "aerotrip"],
  },
  {
    name: "JavaScript",
    group: "Frontend Engineering",
    tier: "core",
    summary:
      "The language underneath the stack — closures, the event loop, promises, modules and DOM behaviour.",
    usage:
      "Application logic in the browser: state transitions, event handling, data shaping and the small interactions a page needs.",
    related: ["TypeScript", "React", "Node.js"],
    relatedProjects: ["nova-store", "3d-react-game", "nexora"],
  },
  {
    name: "React",
    group: "Frontend Engineering",
    tier: "core",
    summary:
      "Component-driven interfaces with explicit data flow, reusable primitives and state that stays close to where it is used.",
    usage:
      "The main interface library for the projects on this site: product grids, filters, forms and interactive scenes.",
    related: ["Next.js", "TypeScript", "JavaScript"],
    relatedProjects: ["aerotrip", "luxora-watches", "nova-store", "3d-react-game"],
  },
  {
    name: "Next.js",
    group: "Frontend Engineering",
    tier: "core",
    summary:
      "The App Router: nested layouts, server components, route handlers, metadata and rendering chosen per route.",
    usage:
      "Used for this portfolio — including the admin CMS you are reading, server actions, dynamic routes and the CV download handler.",
    related: ["React", "TypeScript", "Node.js"],
    relatedProjects: [],
  },
  {
    name: "TypeScript",
    group: "Frontend Engineering",
    tier: "familiar",
    summary:
      "Static types over JavaScript: interfaces, generics, discriminated unions and narrowing at the edges of a system.",
    usage:
      "Types describe database rows, form payloads and component props so a schema change fails at compile time instead of in production.",
    related: ["JavaScript", "React", "Next.js"],
    relatedProjects: [],
  },
  {
    name: "Tailwind CSS",
    group: "Frontend Engineering",
    tier: "familiar",
    summary:
      "Utility-first styling with design tokens, responsive variants and a build step that removes unused rules.",
    usage:
      "Design tokens (colour, type, spacing) are declared once and composed in markup, which keeps the visual system consistent across pages.",
    related: ["CSS3", "Next.js", "Responsive Design"],
    relatedProjects: [],
  },
  {
    name: "GSAP",
    group: "Frontend Engineering",
    tier: "familiar",
    summary:
      "Timeline-based animation with ScrollTrigger, easing control and clean teardown via gsap.context.",
    usage:
      "Entrance reveals, scroll-linked section transitions and the hero timeline — always wrapped in a context that reverts on unmount.",
    related: ["JavaScript", "Three.js", "React"],
    relatedProjects: [],
  },
  {
    name: "Three.js",
    group: "Frontend Engineering",
    tier: "learning",
    summary:
      "Real-time 3D in the browser: scenes, cameras, geometry, materials, lights and the render loop.",
    usage:
      "The geometric sculpture, the Lab experiments and the interactive 3D game project are all built on this renderer.",
    related: ["GSAP", "JavaScript", "React"],
    relatedProjects: ["3d-react-game"],
  },
  {
    name: "Responsive Design",
    group: "Frontend Engineering",
    tier: "core",
    summary:
      "Compositions that hold at every width rather than shrinking a desktop layout until it fits.",
    usage:
      "Each page is designed at mobile, tablet and desktop: type clamps, grids collapse deliberately and nothing depends on hover.",
    related: ["CSS3", "Tailwind CSS", "HTML5"],
    relatedProjects: ["luxury-stay", "smit-bootcamp", "aerotrip"],
  },

  /* 02 — Backend Engineering ------------------------------------------------- */
  {
    name: "Node.js",
    group: "Backend Engineering",
    tier: "familiar",
    summary:
      "Server-side JavaScript: modules, asynchronous I/O, streams and the runtime that hosts an Express API.",
    usage:
      "API servers, scripts and build tooling — including the PDF generation script used for the CV on this site.",
    related: ["Express.js", "REST APIs", "JavaScript"],
    relatedProjects: [],
  },
  {
    name: "Express.js",
    group: "Backend Engineering",
    tier: "familiar",
    summary:
      "A minimal HTTP framework: routing, middleware order, error handlers and request validation.",
    usage:
      "REST backends organised as routes → controllers → models, with authentication middleware guarding private endpoints.",
    related: ["Node.js", "REST APIs", "Authentication"],
    relatedProjects: [],
  },
  {
    name: "REST APIs",
    group: "Backend Engineering",
    tier: "core",
    summary:
      "Resource-oriented HTTP design: verbs, status codes, payload shape, pagination and predictable error responses.",
    usage:
      "Consumed in product catalogues and forms; designed and documented when a project needs its own server.",
    related: ["Node.js", "Express.js", "API Testing"],
    relatedProjects: ["nova-store"],
  },
  {
    name: "Authentication",
    group: "Backend Engineering",
    tier: "familiar",
    summary:
      "Identity flows: password hashing, signed sessions, HTTP-only cookies, protected routes and role-aware access.",
    usage:
      "The Command Center uses bcrypt hashes, signed JWTs in HTTP-only cookies and a server-side session check on every admin route.",
    related: ["Server-side Development", "REST APIs", "Node.js"],
    relatedProjects: ["hcm-lite", "smit-hackathon"],
  },
  {
    name: "Server-side Development",
    group: "Backend Engineering",
    tier: "familiar",
    summary:
      "Application logic that must not live in the browser: validation, data access, authorisation and cache invalidation.",
    usage:
      "Server actions and route handlers power this CMS — writes are authorised, then revalidated so public pages update.",
    related: ["Node.js", "Authentication", "Database Architecture"],
    relatedProjects: [],
  },
  {
    name: "JWT",
    group: "Backend Engineering",
    tier: "familiar",
    summary:
      "Signed tokens carrying a compact claim set, verified on the server with an explicit algorithm allowlist.",
    usage:
      "Admin sessions are signed with HS256, scoped to a subject and an expiry, and read on the server on every request.",
    related: ["Authentication", "Server-side Development", "Node.js"],
    relatedProjects: [],
  },

  /* 03 — Database Systems ---------------------------------------------------- */
  {
    name: "MongoDB",
    group: "Database Systems",
    tier: "familiar",
    summary:
      "Document storage with flexible schemas, embedded versus referenced data, and aggregation pipelines.",
    usage:
      "Used for document-shaped features where a record naturally owns nested arrays, modelled through Mongoose schemas.",
    related: ["Data Modeling", "Database Architecture", "Mongoose"],
    relatedProjects: [],
  },
  {
    name: "Mongoose",
    group: "Database Systems",
    tier: "learning",
    summary:
      "Schema definitions, validation and query helpers on top of MongoDB.",
    usage:
      "Defines collections with typed fields and validation before any document reaches the database.",
    related: ["MongoDB", "Data Modeling"],
    relatedProjects: [],
  },
  {
    name: "PostgreSQL",
    group: "Database Systems",
    tier: "learning",
    summary:
      "A relational database: tables, constraints, joins, indexes and transactions.",
    usage:
      "Studied through relational modelling exercises and Prisma schemas; the production path for this site's CMS.",
    related: ["Prisma", "Database Architecture", "Data Modeling"],
    relatedProjects: [],
  },
  {
    name: "Prisma",
    group: "Database Systems",
    tier: "familiar",
    summary:
      "A typed ORM: a declarative schema, generated client and explicit migrations.",
    usage:
      "Every table in this portfolio — projects, skills, journey, lab, media, messages, profile — is modelled and queried through Prisma.",
    related: ["PostgreSQL", "Data Modeling", "TypeScript"],
    relatedProjects: [],
  },
  {
    name: "Firebase",
    group: "Database Systems",
    tier: "learning",
    summary:
      "Managed application infrastructure: authentication, document storage and realtime listeners.",
    usage:
      "Used in small experiments to compare a managed backend against a hand-written API layer.",
    related: ["Authentication", "Data Modeling"],
    relatedProjects: [],
  },
  {
    name: "Database Architecture",
    group: "Database Systems",
    tier: "familiar",
    summary:
      "How tables relate, where denormalisation helps, and which queries a screen will actually run.",
    usage:
      "Screens are designed against their queries: publish flags, ordering, indexes and the smallest set of joins that renders a page.",
    related: ["Data Modeling", "PostgreSQL", "MongoDB"],
    relatedProjects: [],
  },
  {
    name: "Data Modeling",
    group: "Database Systems",
    tier: "familiar",
    summary:
      "Turning a feature into entities, attributes and relationships before writing a query.",
    usage:
      "Profile, content, projects and lab experiments each have a single owner table so published state has one source of truth.",
    related: ["Database Architecture", "MongoDB", "Prisma"],
    relatedProjects: [],
  },

  /* 04 — Blockchain Development --------------------------------------------- */
  {
    name: "Solidity",
    group: "Blockchain Development",
    tier: "learning",
    summary:
      "The contract language for the EVM: state, functions, modifiers, events and gas-aware patterns.",
    usage:
      "Studying contract structure and writing small practice contracts; no production deployment is claimed.",
    related: ["Smart Contracts", "Foundry", "Web3"],
    relatedProjects: [],
  },
  {
    name: "Foundry",
    group: "Blockchain Development",
    tier: "learning",
    summary:
      "A Solidity-native toolchain for compiling, testing and scripting contracts.",
    usage:
      "Used for practice test suites where contract behaviour is asserted in Solidity rather than JavaScript.",
    related: ["Solidity", "Smart Contracts"],
    relatedProjects: [],
  },
  {
    name: "Smart Contracts",
    group: "Blockchain Development",
    tier: "learning",
    summary:
      "Deterministic programs that hold state on a chain, with immutable logic once deployed.",
    usage:
      "Learning how ownership, access control and events are expressed on-chain before a frontend can read them.",
    related: ["Solidity", "Web3", "Blockchain Fundamentals"],
    relatedProjects: [],
  },
  {
    name: "Web3",
    group: "Blockchain Development",
    tier: "learning",
    summary:
      "Connecting a browser to a wallet and a chain: providers, accounts, reads and signed transactions.",
    usage:
      "Practice integrations that read contract state and request a wallet connection, kept separate from client work.",
    related: ["Smart Contracts", "Solidity", "JavaScript"],
    relatedProjects: [],
  },
  {
    name: "Blockchain Fundamentals",
    group: "Blockchain Development",
    tier: "learning",
    summary:
      "Blocks, consensus, accounts, gas and why a chain is a different trade-off from a database.",
    usage:
      "The theory behind the contract practice: what belongs on-chain, what does not, and what it costs.",
    related: ["Smart Contracts", "Solidity"],
    relatedProjects: [],
  },

  /* 05 — Development Tools --------------------------------------------------- */
  {
    name: "Git",
    group: "Development Tools",
    tier: "core",
    summary:
      "Version control: atomic commits, branches, diffs and the ability to undo a bad change safely.",
    usage:
      "Every project is tracked with small commits, and risky changes are isolated on branches before they reach main.",
    related: ["GitHub", "VS Code", "Development Workflows"],
    relatedProjects: [],
  },
  {
    name: "GitHub",
    group: "Development Tools",
    tier: "core",
    summary:
      "Remote repositories, pull-request review, issues and deployment integrations.",
    usage:
      "Source hosting and the trigger for deployments; project sites on this portfolio are served from connected hosting.",
    related: ["Git", "Development Workflows", "VS Code"],
    relatedProjects: [],
  },
  {
    name: "VS Code",
    group: "Development Tools",
    tier: "core",
    summary:
      "The editor: integrated terminal, language servers, formatting and debugging.",
    usage:
      "Primary editor, configured with TypeScript, ESLint and Tailwind tooling so errors surface while typing.",
    related: ["Git", "TypeScript", "Development Workflows"],
    relatedProjects: [],
  },
  {
    name: "API Testing",
    group: "Development Tools",
    tier: "familiar",
    summary:
      "Exercising endpoints directly: auth headers, payloads, status codes and failure paths.",
    usage:
      "Routes are tested before the UI is wired to them, so a failing request is diagnosed at the API rather than in a component.",
    related: ["REST APIs", "Postman", "Express.js"],
    relatedProjects: [],
  },
  {
    name: "Postman",
    group: "Development Tools",
    tier: "familiar",
    summary:
      "Request collections for exploring and regression-testing an HTTP API.",
    usage:
      "Used to keep a collection of authenticated requests per project while building server routes.",
    related: ["API Testing", "REST APIs"],
    relatedProjects: [],
  },
  {
    name: "Development Workflows",
    group: "Development Tools",
    tier: "core",
    summary:
      "The repeatable path from an idea to a deployed change: plan, build, typecheck, build, verify.",
    usage:
      "Each change in this repository ends with lint, a TypeScript check and a production build before it is called finished.",
    related: ["Git", "GitHub", "VS Code"],
    relatedProjects: [],
  },
];

export const skillGroups = skillSections.map((section) => ({
  title: section.group,
  items: skillCatalog
    .filter((skill) => skill.group === section.group)
    .map((skill) => skill.name),
}));

export function skillSeedFor(name: string) {
  return skillCatalog.find((skill) => skill.name === name) ?? null;
}
