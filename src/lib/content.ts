export const site = {
  brand: "IBSAM® TECH",
  brandPlain: "IBSAM TECH",
  name: "Muhammad Ibsam",
  title: "Full-Stack Web Developer",
  tagline: "Building digital experiences through engineering, creativity and modern technology.",
  location: "Karachi, Pakistan",
  phone: "03228742404",
  whatsapp: "+923228742404",
  whatsappUrl: "https://wa.me/923228742404",
  email: "muhammadibsam63@gmail.com",
  github: "https://github.com/muhammadibsam63",
  instagram: "https://www.instagram.com/muhammad_ibsam_09/",
  linkedin: "https://www.linkedin.com/mynetwork/grow/",
  cvPath: "/cv/download",
  description:
    "Full-stack web developer from Karachi building responsive, interactive and reliable web applications with React, Next.js, Node.js and modern databases.",
} as const;

export const navLinks = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "Philosophy", href: "/#philosophy" },
  { label: "Certificates", href: "/#certificates" },
  { label: "Contact", href: "/#contact" },
] as const;

export const services = [
  {
    title: "Custom Website Development",
    description:
      "Building complete websites from the first layout decision to the deployed product, with attention to structure, speed and long-term maintainability.",
    tags: ["Next.js", "React", "SEO"],
  },
  {
    title: "Responsive Web Development",
    description:
      "Interfaces that hold their composition on every screen — fluid type, honest breakpoints and layouts that never overflow.",
    tags: ["HTML5", "CSS3", "Tailwind CSS"],
  },
  {
    title: "React.js Development",
    description:
      "Component-driven frontends with predictable state, reusable UI primitives and clean data flow between views.",
    tags: ["React", "Context API", "Redux Toolkit"],
  },
  {
    title: "Next.js Development",
    description:
      "App Router applications with server components, dynamic routes, metadata and rendering choices made per route.",
    tags: ["Next.js", "App Router", "SSR"],
  },
  {
    title: "Full-Stack Web Applications",
    description:
      "Connecting a polished client to a real server: authentication, data models, validation and the API layer in between.",
    tags: ["Node.js", "Express", "MongoDB"],
  },
  {
    title: "Backend Development",
    description:
      "REST APIs with middleware, role-aware authorization, structured error handling and database queries kept server-side.",
    tags: ["Express.js", "JWT", "PostgreSQL"],
  },
  {
    title: "API Integration",
    description:
      "Wiring third-party and internal services into an interface with loading states, failure paths and typed responses.",
    tags: ["REST APIs", "Async/Await", "Axios"],
  },
  {
    title: "Database Integration",
    description:
      "Schema design, relationships and query patterns across document and relational databases.",
    tags: ["MongoDB", "Mongoose", "PostgreSQL"],
  },
  {
    title: "E-Commerce Development",
    description:
      "Storefronts with catalogue browsing, filtering, cart state and product detail flows built to be extended.",
    tags: ["React", "REST APIs", "State Management"],
  },
  {
    title: "Interactive UI Development",
    description:
      "Motion that supports the content: scroll storytelling, reveals and canvas scenes that stay optional and performant.",
    tags: ["GSAP", "Framer Motion", "Three.js"],
  },
  {
    title: "Website Optimization",
    description:
      "Reducing main-thread work, lazy-loading heavy scenes and keeping real content visible before animation runs.",
    tags: ["Next/Image", "Code Splitting", "Accessibility"],
  },
] as const;

export { skillGroups, skillSections } from "./skillCatalog";

export const technologies = [
  "React", "Next.js", "JavaScript", "Node.js", "Express", "MongoDB",
  "PostgreSQL", "REST APIs", "Tailwind CSS", "GSAP", "Git", "Three.js",
] as const;

export const journey = [
  {
    title: "Matric Completed",
    organisation: "Secondary education",
    category: "Education",
    period: "Completed",
    description:
      "Finished matriculation and chose a technology-focused study path rather than closing the door on further education.",
    details:
      "Matriculation is the first formal milestone in this journey. It is listed without a date because the exact year is not published here.",
  },
  {
    title: "College Student",
    organisation: "Current academic journey",
    category: "Education",
    period: "Ongoing",
    description:
      "Studying at college while building software alongside it — coursework and projects running in parallel.",
    details:
      "College study continues while the practical work on this site is built outside class hours. No degree or completion date is claimed.",
  },
  {
    title: "SMIT Training",
    organisation: "Saylani Mass IT Training",
    category: "Training",
    period: "Completed",
    description:
      "Web development training at Saylani Mass IT Training, covering the frontend and backend foundations used in every project here.",
    details:
      "The training covered HTML, CSS, JavaScript and React on the client, with Node.js, Express and databases on the server. It is the formal instruction behind the self-directed project work.",
  },
  {
    title: "Practical Project Building",
    organisation: "Independent work",
    category: "Projects",
    period: "Ongoing",
    description:
      "Building and deploying frontend, backend and full-stack applications — eleven live projects are documented on this site.",
    details:
      "Each project is verified against its live deployment and documented as a case study: the interface, the features that actually exist and the stack in use. No repositories are listed because none were provided publicly.",
  },
  {
    title: "Two Hackathons",
    organisation: "Hackathon participation",
    category: "Competition",
    period: "2 participations",
    description:
      "Took part in two hackathons, including the MaintainIQ build documented here. No awards or placements are claimed.",
    details:
      "Hackathon work is judged on time pressure rather than polish. MaintainIQ is the public outcome: a role-aware maintenance dashboard concept built during a SMIT hackathon.",
  },
  {
    title: "Full-Stack Development",
    organisation: "Continuous learning",
    category: "Learning",
    period: "Ongoing",
    description:
      "Continuing to explore modern development: deeper Node.js, database modelling and the engineering around a shipped product.",
    details:
      "Current focus is the server side of the stack — authentication, schema design, caching and the operational work that turns a working demo into a maintainable application.",
  },
] as const;

