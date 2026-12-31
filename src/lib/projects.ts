import { SMIT_THUMBNAIL } from "./smit-thumbnail";
import { FOODBRIDGE_THUMBNAIL } from "./foodbridge-thumbnail";
import { APEX_THUMBNAIL } from "./apex-thumbnail";
import { FREELANCEHUB_THUMBNAIL } from "./freelancehub-thumbnail";
import { TRIMORA_THUMBNAIL } from "./trimora-thumbnail";
import { AUREVE_THUMBNAIL } from "./aureve-thumbnail";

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
    slug: "smit-bootcamp",
    title: "SMIT BOOTCAMP",
    subtitle: "Complete Bootcamp Management Platform.",
    category: "Full-Stack",
    number: "01",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://smit-bootcamp.vercel.app/",
    githubUrl: "https://github.com/muhammadibsam63/smit-bootcamp",
    thumbnail: SMIT_THUMBNAIL,
    description:
      "A complete bootcamp management platform with HR, staff, mentor and student portals, QR attendance and an AI chatbot.",
    overview:
      "SMIT BOOTCAMP runs a whole bootcamp from one platform: HR command center, staff, mentor and student portals, reverse QR attendance with automatic check-in and check-out, applications, batches, assignments and an AI assistant on public pages and portals.",
    purpose:
      "Built to replace scattered spreadsheets and manual attendance with one secure system every role can use.",
    problem:
      "Bootcamp operations span admissions, batches, attendance and communication. The platform needed role-based access and verifiable attendance without slowing daily work.",
    features: [
      "HR, staff, mentor and student portals with role-based access",
      "Reverse QR attendance with automatic check-in / check-out",
      "Applications, batches, campuses and assignments",
      "AI chatbot for visitors and portal users",
      "Email verification and password activation flows",
    ],
    technologies: ["Next.js", "MongoDB", "Vercel"],
    featured: true,
    order: 1,
  },
  {
    slug: "freelancehub-x",
    title: "FreelanceHub X",
    subtitle: "A cinematic, merit-based freelancing ecosystem.",
    category: "Full-Stack",
    number: "02",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://freelancerhub-x.vercel.app/",
    thumbnail: FREELANCEHUB_THUMBNAIL,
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
    order: 2,
  },
  {
    slug: "trimora-traders",
    title: "Trimora Traders",
    subtitle: "A digital luxury house curating considered living.",
    category: "E-Commerce",
    number: "03",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://trimora-traders.vercel.app/",
    thumbnail: TRIMORA_THUMBNAIL,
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
    order: 3,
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
    slug: "aureve",
    title: "AUREVÉ",
    subtitle: "Luxury watch e-commerce — Timeless by Design.",
    category: "E-Commerce",
    number: "04",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://aureve-watches.vercel.app/",
    githubUrl: "https://github.com/muhammadibsam63/Premium-Watch-Store-Ecommerce",
    thumbnail: AUREVE_THUMBNAIL,
    description:
      "An emerald-and-gold luxury watch store with a cinematic hero, Build Your Watch studio, cart, cash-on-delivery checkout and a full admin workspace.",
    overview:
      "AUREVÉ is a complete luxury watch e-commerce platform: an emerald royal storefront with a three-slide cinematic hero, 81 watches across collections, product pages, Build Your Watch customisation, wishlist, cart and cash-on-delivery checkout, customer accounts with email verification, order tracking and an admin studio for products, users, orders and homepage content.",
    purpose:
      "Built to prove a full commerce product end to end — storefront, accounts, orders and admin — with a premium identity that never feels like a template.",
    problem:
      "Luxury retail needs atmosphere and trust at the same time: the store had to feel cinematic while keeping real catalogue, checkout and admin workflows fast and clear.",
    features: [
      "Cinematic three-slide hero with luxury preloader",
      "81 watches across Emerald, Nocturne and Sovereign collections",
      "Build Your Watch customisation studio",
      "Cart, wishlist and cash-on-delivery checkout",
      "Customer accounts with email verification and order history",
      "Admin studio: products, users, orders, login activity and homepage content",
      "MongoDB Atlas persistence with real order records",
      "GSAP motion throughout, responsive on every screen",
    ],
    technologies: ["Next.js", "MongoDB", "GSAP", "Vercel"],
    featured: true,
    order: 4,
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
    slug: "foodbridge",
    title: "FOODBRIDGE",
    subtitle: "Rescue Food. Reduce Waste. Feed Hope.",
    category: "Full-Stack",
    number: "05",
    year: "2026",
    deployment: "Vercel",
    liveUrl: "https://foodbridge-ten-eta.vercel.app/",
    githubUrl: "https://github.com/muhammadibsam63/Foodbridge",
    thumbnail: FOODBRIDGE_THUMBNAIL,
    description:
      "An AI-powered food donation platform for Karachi connecting surplus food donors with verified welfare organizations and volunteer riders.",
    overview:
      "FOODBRIDGE connects surplus food from donors with verified welfare organizations across Karachi — safely, quickly, and with a complete record of every pickup. Donors post surplus food, welfare organizations claim it, and volunteer riders deliver it with one-time pickup codes, while an AI assistant helps every role.",
    purpose:
      "Built so good food reaches people instead of landfills, with verified organizations and a transparent record of every donation.",
    problem:
      "Surplus food and hungry communities exist in the same city but rarely meet in time. The platform needed verified trust, fast matching and safe handover between donors, welfare organizations and riders.",
    features: [
      "Donor, welfare organization, volunteer rider and admin roles",
      "Verified organizations with one-time pickup codes",
      "AI assistant for donors and organizations",
      "Donation tracking with a complete pickup record",
      "Installable PWA with Android app download",
    ],
    technologies: ["Next.js", "MongoDB", "OpenRouter", "Vercel"],
    featured: true,
    order: 5,
  },
  {
    slug: "apex-velocity",
    title: "APEX VELOCITY",
    subtitle: "AAA-style open-world 3D racing in the browser.",
    category: "3D / Interactive",
    number: "06",
    year: "2026",
    deployment: "Cloudflare Pages",
    liveUrl: "https://enraged-riders.pages.dev/",
    githubUrl: "https://github.com/muhammadibsam63/Enraged_Riders_Car_game",
    thumbnail: APEX_THUMBNAIL,
    description:
      "An open-world 3D racing game playable in the browser: 10 cars, 6 environments, 10 game modes, AI racers, traffic, weather and a full garage.",
    overview:
      "APEX VELOCITY is a genuinely playable open-world racing game built with Three.js: real vehicle physics, 10 original cars with a garage, 6 environments from mega city to coastal and mountain roads, day and weather systems, AI traffic and racers, cockpit camera and touch plus gamepad controls.",
    purpose:
      "Built to prove a console-style racing experience can run in a browser tab on desktop, Android and iPhone with no install.",
    problem:
      "Browser games usually feel like demos. The challenge was real driving physics, a living open world and premium presentation at smooth frame rates on ordinary devices.",
    features: [
      "10 cars, full garage and 6 open environments",
      "10 race modes with AI racers, traffic and cops",
      "Weather and time-of-day systems",
      "Cockpit, chase and hood cameras",
      "Keyboard, gamepad and touch controls with graphics presets",
    ],
    technologies: ["Next.js", "Three.js", "TypeScript", "PWA"],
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
  "smit-bootcamp",
  "freelancehub-x",
  "trimora-traders",
  "aureve",
  "foodbridge",
  "apex-velocity",
] as const;

export const projectCategories = [
  "All",
  "Full-Stack",
  "Frontend",
  "3D / Interactive",
  "E-Commerce",
  "Hackathon",
] as const;
