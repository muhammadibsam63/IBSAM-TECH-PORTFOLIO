export type ProjectSeed = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  number: string;
  year: string;
  deployment: string;
  liveUrl: string;
  githubUrl?: string;
  thumbnail: string;
  description: string;
  overview: string;
  purpose: string;
  problem: string;
  features: string[];
  technologies: string[];
  featured: boolean;
  order: number;
};

/**
 * Every entry below was verified by opening the live URL.
 * No repositories are listed because no public repository was provided.
 */
export const projectSeeds: ProjectSeed[] = [
  {
    slug: "freelancehub-x",
    title: "FreelanceHub X",
    subtitle: "A cinematic, merit-based freelancing ecosystem.",
    category: "Full-Stack",
    number: "01",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://freelancerhub-x.vercel.app/",
    thumbnail: "/images/projects/freelancerhub-x.webp",
    description:
      "A cinematic, merit-based freelancing ecosystem. Verified skills, practical assessments, AI interviews and structured contracts connect proven talent with meaningful work.",
    overview:
      "FreelanceHub X is a talent marketplace built around merit rather than self-reported profiles: verified skills, practical assessments, AI-led interviews and structured contracts connect proven talent with meaningful work.",
    purpose:
      "Built to explore a hiring flow where trust comes from demonstrated ability rather than claims.",
    problem:
      "Freelance marketplaces struggle to separate proven skill from self-promotion. The product needed assessments and interviews inside the hiring flow itself.",
    features: [
      "Verified skills and practical assessments",
      "AI-led interview flow",
      "Structured contracts between talent and clients",
      "Talent and client dashboards",
    ],
    technologies: ["Next.js", "React", "Tailwind CSS"],
    featured: true,
    order: 1,
  },
  {
    slug: "trimora-traders",
    title: "Trimora Traders",
    subtitle: "A digital luxury house curating considered living.",
    category: "E-Commerce",
    number: "02",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://trimora-traders.vercel.app/",
    thumbnail: "/images/projects/trimora-traders.webp",
    description:
      "TRIMORA TRADERS — a digital luxury house curating considered living. Ceramics, linen, light and objects chosen for craft, longevity and quiet confidence.",
    overview:
      "Trimora Traders is an editorial storefront for a luxury house: ceramics, linen, light and objects chosen for craft, longevity and quiet confidence, presented with restraint.",
    purpose:
      "Built as an exercise in quiet luxury e-commerce, where atmosphere and product photography carry the experience.",
    problem:
      "Luxury retail loses value when the interface feels promotional. The store needed to feel calm and considered on every screen.",
    features: [
      "Curated product collections",
      "Editorial product presentation",
      "Responsive storefront",
    ],
    technologies: ["React", "Vite", "React Router", "Tailwind CSS", "Framer Motion"],
    featured: true,
    order: 2,
  },
  {
        slug: "hcm-lite",
    title: "HCM Lite",
    subtitle: "A human capital management app with a logged-in entry point.",
    category: "Full-Stack",
    number: "11",
    year: "2026",
    deployment: "Netlify",
    liveUrl: "https://calm-lebkuchen-7e99c8.netlify.app/login",
    thumbnail: "/images/projects/hcm-lite.webp",
    description:
      "A human capital management web app whose public entry point is an authentication screen with demo admin, employee and HR accounts.",
    overview:
      "HCM Lite is a web application deployed on Netlify whose public entry point is a login screen. The sign-in card includes demo accounts for Admin, Employee and HR roles, which suggests a role-aware workspace behind authentication.",
    purpose:
      "Built to practise authentication-gated application flows for a human-capital-management style product, and to explore how different roles enter the same system.",
    problem:
      "The interface needed a single, clear entry point that could route three different workplace roles into one product without exposing the workspace to unauthenticated visitors.",
    features: [
      "Dedicated /login route as the public entry point",
      "Email and password authentication form",
      "Demo accounts for Admin, Employee and HR roles",
      "Role selection that autofills demo credentials",
      "Sign-in view rendered inside a branded workspace frame",
    ],
    technologies: ["React", "Authentication", "Netlify"],
    featured: false,
    order: 11,
  },
  {
        slug: "skillforge-pro",
    title: "SkillForge Pro",
    subtitle: "A course platform landing experience with a catalogue and learner proof.",
    category: "Frontend",
    number: "04",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://skillforgepro-web.vercel.app/",
    thumbnail: "/images/projects/skillforge-pro.webp",
    description:
      "A project-based learning platform marketing site with a course catalogue, instructor profiles, testimonials and an FAQ.",
    overview:
      "SkillForge Pro presents a course platform: a hero with enrolment messaging, a popular-course catalogue with pricing and ratings, instructor profiles, learner testimonials, an FAQ accordion, a newsletter block and a full footer. A light/dark theme toggle is available in the header.",
    purpose:
      "Designed as the public front door for an education product, where the catalogue and social proof have to carry the decision to enrol.",
    problem:
      "Course platforms compete on trust. The page needed to surface outcomes, instructors and pricing quickly without burying the catalogue under marketing copy.",
    features: [
      "Hero with enrolment badge and dual calls to action",
      "Course cards with category, level, rating, duration and discounted price",
      "Favourite toggle on each course",
      "Instructor section with student counts and course totals",
      "Learner testimonial cards",
      "FAQ accordion with expandable answers",
      "Newsletter form and light/dark theme toggle",
    ],
    technologies: ["React", "Framer Motion"],
    featured: true,
    order: 4,
  },
  {
    slug: "aerotrip",
    title: "AeroTrip",
    subtitle: "A flight booking interface built around a real search flow.",
    category: "Frontend",
    number: "03",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://aero-trip-jet.vercel.app/",
    thumbnail: "/images/projects/aerotrip.webp",
    description:
      "A travel booking experience with a multi-mode flight search, destination discovery, featured fares and package deals.",
    overview:
      "AeroTrip is a travel product interface: a cinematic hero leads into a flight search panel with round-trip, one-way and multi-city modes, origin and destination selection, dates and traveller counts. Below it sit destination cards, featured flights with fare badges, airline partners, offers, flight-and-stay packages and traveller reviews.",
    purpose:
      "Built to practise a dense, stateful booking interface where several inputs must stay coherent while the visual design stays calm.",
    problem:
      "Flight search forms are naturally cluttered. The challenge was keeping route, date and traveller inputs legible inside a premium travel layout without losing the search behaviour.",
    features: [
      "Round trip, one-way and multi-city search modes",
      "From / To airport selectors with a swap action",
      "Depart, return and traveller controls",
      "Destination discovery cards with weather and starting fares",
      "Featured flight cards with fare badges and amenity icons",
      "Saved-flight action per result",
      "Currency selector and light/dark theme toggle",
      "Flight-and-stay package cards and traveller review carousel",
    ],
    technologies: ["React", "React Router", "Framer Motion"],
    featured: true,
    order: 3,
  },
  {
    slug: "3d-react-game",
    title: "3D React Game",
    subtitle: "A browser game rendered in three dimensions from a React app.",
    category: "3D / Interactive",
    number: "07",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://react-3-d-game-cdq4.vercel.app/",
    thumbnail: "/images/projects/3d-react-game.webp",
    description:
      "A daylight zombie survival game with a 3D scene, mode selection and an in-browser play loop.",
    overview:
      "The project opens on a game title screen with a mode-selection prompt and a play action, then hands the visitor into a browser-playable 3D survival game. The scene is rendered live rather than as a video or image sequence.",
    purpose:
      "An exploration of interactive 3D inside React — camera, scene and game state driven from a component tree rather than a static page.",
    problem:
      "Browser games need immediate responsiveness. The entry screen had to load quickly and make the jump into the playable scene obvious.",
    features: [
      "Daylight zombie survival theme",
      "Title screen with mode selection prompt",
      "Play action that enters the game",
      "Live 3D scene rendered in the browser",
    ],
    technologies: ["React", "Three.js", "Game Logic", "Vercel"],
    featured: false,
    order: 7,
  },
  {
    slug: "luxury-stay",
    title: "Luxury Stay Hostel",
    subtitle: "A boutique stay booking experience with a search-first hero.",
    category: "Frontend",
    number: "05",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://pro-luxuary-stay-hostel-fj51.vercel.app/",
    thumbnail: "/images/projects/luxury-stay.webp",
    description:
      "A hand-picked hotel and villa booking site with destination, date and guest search, plus offers and gallery browsing.",
    overview:
      "Luxury Stay presents independent hotels, villas and riads. The hero combines editorial typography with a booking bar for destination, check-in, check-out and guests, and the navigation covers hotels, destinations, offers, gallery and about.",
    purpose:
      "Built as a premium hospitality front end where a single search bar has to feel as considered as the photography around it.",
    problem:
      "A hotel hero must sell atmosphere and convert at the same time. The design needed the search controls visible immediately without breaking the editorial composition.",
    features: [
      "Destination, check-in, check-out and guest search bar",
      "Curated-property hero messaging",
      "Hotels, destinations, offers and gallery navigation",
      "Saved-property action and sign-in entry",
      "Editorial full-bleed imagery",
    ],
    technologies: ["React", "React Router", "Framer Motion"],
    featured: true,
    order: 5,
  },
  {
    slug: "luxora-watches",
    title: "Luxora Watches",
    subtitle: "A premium watch store with a builder, journal and flash-sale timer.",
    category: "E-Commerce",
    number: "06",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://luxora-watches-phi.vercel.app/",
    thumbnail: "/images/projects/luxora-watches.webp",
    description:
      "A luxury watch storefront with collections, a build-your-watch flow, a journal and a live flash-sale countdown.",
    overview:
      "Luxora is a watch commerce experience: serif-led editorial typography, a flash-sale countdown, collection and product discovery, a build-your-watch configurator entry, journal content and standard account, wishlist and cart actions.",
    purpose:
      "An exercise in luxury e-commerce art direction, where restraint and product photography do more work than interface decoration.",
    problem:
      "Luxury products lose value when the interface feels like a discount marketplace. The store needed urgency (the sale timer) without cheapening the brand.",
    features: [
      "Flash-sale countdown with ending time",
      "Shop menu, collections and journal sections",
      "Build Your Watch configurator entry point",
      "Product spotlight with specification highlights",
      "Wishlist, cart and account navigation",
      "Search entry with keyboard shortcut hint",
    ],
    technologies: ["React", "React Router", "Tailwind CSS", "Framer Motion"],
    featured: true,
    order: 6,
  },
  {
    slug: "nova-store",
    title: "NovaStore",
    subtitle: "A catalogue-driven storefront powered by a public product API.",
    category: "E-Commerce",
    number: "08",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://ecomerce-web-ebon.vercel.app/",
    thumbnail: "/images/projects/nova-store.png",
    description:
      "An e-commerce catalogue with API-fed products, category filtering, discounts, ratings, wishlist and cart actions.",
    overview:
      "NovaStore lists products fetched from a live product API: a category sidebar spanning beauty, fragrances, furniture, groceries, laptops and more, product cards with discount badges, stock counts, ratings, struck-through original prices, add-to-cart and detail links.",
    purpose:
      "Built to practise consuming a real REST product API and keeping a large catalogue browsable through category navigation and card-level actions.",
    problem:
      "With hundreds of products from one endpoint, the interface had to stay fast and readable while every card still carried price, discount, rating and stock information.",
    features: [
      "Category navigation across 24 product categories",
      "API-fed product grid with images and descriptions",
      "Discount percentages and struck-through original prices",
      "Star ratings and remaining-stock indicators",
      "Add to cart and wishlist actions",
      "Dedicated product detail links",
    ],
    technologies: ["React", "REST APIs", "E-Commerce UI", "Vercel"],
    featured: false,
    order: 8,
  },
  {
    slug: "nexora",
    title: "NEXORA",
    subtitle: "An esports platform landing page with a competitive identity.",
    category: "Frontend",
    number: "09",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://nexora-3nlw.vercel.app/",
    thumbnail: "/images/projects/nexora.png",
    description:
      "A gaming community and esports site with season theming, platform statistics, feature pillars and a game roster.",
    overview:
      "NEXORA is a competitive gaming destination: a season-tagged hero, headline platform metrics, feature pillars covering competitive play, multiplayer, community and esports events, and a trending game grid with ratings and play actions.",
    purpose:
      "A study in gaming-brand art direction — high-contrast type, dark surfaces and stat-led social proof without sacrificing page structure.",
    problem:
      "Gaming sites tend to overload effects. This one needed a strong identity while keeping the information architecture and navigation readable.",
    features: [
      "Season 04 hero with primary and secondary actions",
      "Platform statistics (players, titles, prize pools, uptime)",
      "Four feature pillars for competitive, multiplayer, community and esports",
      "Trending game cards with ratings, genres and play actions",
      "Dashboard and community navigation entries",
      "Discord, Twitch, X and YouTube links",
    ],
    technologies: ["React", "UI Design", "Responsive Design", "Vercel"],
    featured: false,
    order: 9,
  },
  {
    slug: "smit-hackathon",
    title: "MaintainIQ",
    subtitle: "An asset and work-order system built during a SMIT hackathon.",
    category: "Hackathon",
    number: "10",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://smit-hackathon-maintain-iq.vercel.app/",
    thumbnail: "/images/projects/maintain-iq.png",
    description:
      "A maintainability dashboard concept with role-based access, technician diagnostics and an authentication entry.",
    overview:
      "MaintainIQ is a smart asset and work-order management concept: hardware deployments, diagnostic pipelines and operational handovers. The public view is a split authentication screen with role-based access messaging, technician diagnostic logs and Google Workspace sign-in, plus a registration path.",
    purpose:
      "Built during a hackathon to explore how maintenance teams could authorise handovers and track assets from one workspace.",
    problem:
      "Maintenance workflows span roles and devices. The product needed an access model clear enough to onboard technicians quickly under hackathon time pressure.",
    features: [
      "Split authentication screen with product summary",
      "Email and password sign-in",
      "Role-based access control messaging",
      "Technician diagnostics logs entry point",
      "Google Workspace sign-in option",
      "Registration path for new accounts",
    ],
    technologies: ["React", "Authentication", "Hackathon", "Vercel"],
    featured: true,
    order: 10,
  },
];

/*
 * The public exhibition shows these six live builds, in this fixed order.
 * The admin can still edit every record; ordering here is the design choice.
 */
export const SHOWCASE_PROJECT_SLUGS = [
  "freelancehub-x",
  "trimora-traders",
  "aerotrip",
  "skillforge-pro",
  "luxury-stay",
  "luxora-watches",
] as const;

export const projectCategories = [
  "All",
  "Full-Stack",
  "Frontend",
  "3D / Interactive",
  "E-Commerce",
  "Hackathon",
] as const;
