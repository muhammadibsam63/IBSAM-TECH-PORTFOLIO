import { db } from "./db";
import { projectSeeds, type ProjectSeed } from "./projects";
import { journey, services } from "./content";
import { skillCatalog, skillCatalog as skills } from "./skillCatalog";
import { labCatalog, type LabCategory } from "./lab";

export type Project = ProjectSeed & {
  id?: string;
  published?: boolean;
  seoTitle?: string;
  seoDescription?: string;
};

function parseList(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function fromRow(row: {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  problem: string;
  purpose: string;
  overview: string;
  features: string;
  technologies: string;
  category: string;
  thumbnail: string;
  liveUrl: string;
  githubUrl: string;
  year: string;
  deployment: string;
  featured: boolean;
  published: boolean;
  order: number;
  seoTitle: string;
  seoDescription: string;
}): Project {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    problem: row.problem,
    purpose: row.purpose,
    overview: row.overview,
    features: parseList(row.features),
    technologies: parseList(row.technologies),
    category: row.category,
    thumbnail: row.thumbnail,
    liveUrl: row.liveUrl,
    githubUrl: row.githubUrl,
    year: row.year,
    deployment: row.deployment,
    featured: row.featured,
    published: row.published,
    order: row.order,
    number: String(row.order).padStart(2, "0"),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
  };
}

const seeded: Project[] = projectSeeds.map((project) => ({
  ...project,
  published: true,
}));

/*
 * Public project list is curated in code (src/lib/projects.ts): SMIT BOOTCAMP
 * first, FreelanceHub X second, the rest in seed order. Database rows still
 * supply content for projects the admin edits, but a stale DB cannot drop the
 * two lead projects, resurrect removed ones, or change the public order.
 */
const REMOVED_PROJECT_SLUGS = new Set(["skillforge-pro", "luxury-stay", "luxora-watches", "aerotrip"]);
const SEED_AUTHORITATIVE_SLUGS = new Set([
  "smit-bootcamp",
  "freelancehub-x",
  "trimora-traders",
  "aureve",
  "foodbridge",
  "apex-velocity",
]);

function mergePublicProjects(dbProjects: Project[]): Project[] {
  const bySlug = new Map<string, Project>();
  for (const project of dbProjects) {
    if (!REMOVED_PROJECT_SLUGS.has(project.slug)) bySlug.set(project.slug, project);
  }
  for (const project of seeded) {
    if (SEED_AUTHORITATIVE_SLUGS.has(project.slug) || !bySlug.has(project.slug)) {
      bySlug.set(project.slug, project);
    }
  }
  const seedOrder = new Map(seeded.map((project) => [project.slug, project.order]));
  return [...bySlug.values()]
    .sort(
      (a, b) =>
        (seedOrder.get(a.slug) ?? 100 + a.order) - (seedOrder.get(b.slug) ?? 100 + b.order),
    )
    .map((project, index) => ({
      ...project,
      order: index + 1,
      number: String(index + 1).padStart(2, "0"),
    }));
}

export async function getProjects(options?: { includeDrafts?: boolean }): Promise<Project[]> {
  try {
    const rows = await db.project.findMany({
      where: options?.includeDrafts ? {} : { published: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    if (rows.length > 0) {
      const projects = rows.map(fromRow);
      return options?.includeDrafts ? projects : mergePublicProjects(projects);
    }
  } catch {
    // Database unavailable (fresh clone / build without a database) — use the
    // verified seed content so the public site is never empty.
  }
  return options?.includeDrafts
    ? seeded
    : mergePublicProjects(seeded.filter((project) => project.published !== false));
}

export async function getProject(slug: string): Promise<Project | null> {
  if (REMOVED_PROJECT_SLUGS.has(slug)) return null;
  if (SEED_AUTHORITATIVE_SLUGS.has(slug)) {
    return seeded.find((project) => project.slug === slug) ?? null;
  }
  try {
    const row = await db.project.findUnique({ where: { slug } });
    if (row) return fromRow(row);
  } catch {
    // fall through to seeds
  }
  return seeded.find((project) => project.slug === slug) ?? null;
}

export type SkillItem = {
  id: string;
  name: string;
  group: string;
  tier: string;
  summary: string;
  usage: string;
  icon: string;
  related: string[];
  relatedProjects: string[];
  order: number;
};

function catalogSkill(name: string) {
  return skillCatalog.find((skill) => skill.name === name) ?? null;
}

/**
 * Database fields win, but a record created before the detail fields existed
 * still receives its reviewed catalogue copy so the explorer never shows an
 * empty panel.
 */
function withSkillDetail(row: {
  id: string;
  name: string;
  group: string;
  tier: string;
  summary: string;
  usage: string;
  icon: string;
  related: string;
  relatedProjects: string;
  order: number;
}): SkillItem {
  const seed = catalogSkill(row.name);
  return {
    id: row.id,
    name: row.name,
    group: row.group,
    tier: row.tier || seed?.tier || "familiar",
    summary: row.summary || seed?.summary || "",
    usage: row.usage || seed?.usage || "",
    icon: row.icon,
    related: parseList(row.related).length > 0 ? parseList(row.related) : (seed?.related ?? []),
    relatedProjects:
      parseList(row.relatedProjects).length > 0
        ? parseList(row.relatedProjects)
        : (seed?.relatedProjects ?? []),
    order: row.order,
  };
}

export async function getSkills(): Promise<SkillItem[]> {
  try {
    const rows = await db.skill.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    });
    if (rows.length > 0) return rows.map(withSkillDetail);
  } catch {
    // seeds below
  }
  return skills.map((skill, index) => ({
    id: `skill-${index}`,
    name: skill.name,
    group: skill.group,
    tier: skill.tier,
    summary: skill.summary,
    usage: skill.usage,
    icon: "",
    related: skill.related,
    relatedProjects: skill.relatedProjects,
    order: index,
  }));
}

export type JourneyItem = {
  id: string;
  title: string;
  organisation: string;
  description: string;
  details: string;
  category: string;
  period: string;
  order: number;
};

export async function getJourney(): Promise<JourneyItem[]> {
  try {
    const rows = await db.experience.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    if (rows.length > 0) return rows;
  } catch {
    // seeds below
  }
  return journey.map((item, index) => ({
    id: `journey-${index}`,
    title: item.title,
    organisation: item.organisation,
    description: item.description,
    details: item.details,
    category: item.category,
    period: item.period,
    order: index,
  }));
}

export type LabRecord = {
  id: string;
  key: string;
  title: string;
  description: string;
  category: string;
  previewImage: string;
  published: boolean;
  enabled: boolean;
  order: number;
};

/**
 * Only experiments that are both published and enabled reach the public page.
 * The order is the editor's order.
 */
export async function getLabExperiments(): Promise<LabRecord[]> {
  try {
    const rows = await db.labExperiment.findMany({
      where: { published: true, enabled: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    if (rows.length > 0) return rows;
  } catch {
    // catalogue below
  }
  return labCatalog.map((experiment) => ({
    id: `lab-${experiment.key}`,
    key: experiment.key,
    title: experiment.title,
    description: experiment.description,
    category: experiment.category as LabCategory,
    previewImage: "",
    published: true,
    enabled: true,
    order: experiment.order,
  }));
}

export type ContentMap = Record<string, unknown>;

export async function getContent<T extends ContentMap>(key: string, fallback: T): Promise<T> {
  try {
    const row = await db.siteContent.findUnique({ where: { key } });
    if (!row) return fallback;
    return { ...fallback, ...(JSON.parse(row.value) as T) };
  } catch {
    return fallback;
  }
}

export const homeContentDefaults = {
  availability: "Open to internship opportunities",
  role: "Full-Stack Web Developer",
  intro:
    "Building digital experiences through engineering, creativity and modern technology.",
  statement: "IDEAS INTO INTERACTIVE DIGITAL EXPERIENCES.",
  ctaTitle: "LET'S BUILD SOMETHING EXTRAORDINARY.",
} as const;

export const aboutContentDefaults = {
  bio: "I am Muhammad Ibsam, a full-stack web developer from Karachi. I build interfaces that feel considered and back them with real application logic. My work sits between design and engineering: React and Next.js on the client, Node.js, Express and databases on the server.",
  philosophy:
    "I would rather ship a clear, fast product than an impressive prototype. Every project here is live, and each one taught me something the previous one did not.",
  goals:
    "I am looking for an internship or entry-level role where I can work on production applications, learn from a senior team and keep building in public.",
} as const;

export type EducationItem = {
  id: string;
  institution: string;
  qualification: string;
  field: string;
  period: string;
  grade: string;
  description: string;
  current: boolean;
  order: number;
  published: boolean;
};

export async function getEducation(): Promise<EducationItem[]> {
  try {
    const rows = await db.education.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    if (rows.length > 0) return rows as EducationItem[];
  } catch {
    // fallback below
  }
  return [
    {
      id: "edu-1",
      institution: "Secondary Education",
      qualification: "Matriculation",
      field: "",
      period: "Completed",
      grade: "",
      description: "Finished matriculation and chose a technology-focused study path.",
      current: false,
      order: 0,
      published: true,
    },
    {
      id: "edu-2",
      institution: "College",
      qualification: "College student",
      field: "",
      period: "Ongoing",
      grade: "",
      description: "Studying at college while building software alongside it.",
      current: true,
      order: 1,
      published: true,
    },
    {
      id: "edu-3",
      institution: "Saylani Mass IT Training",
      qualification: "Web Development Course",
      field: "Web development",
      period: "Completed",
      grade: "",
      description: "Web development training covering frontend and backend foundations.",
      current: false,
      order: 2,
      published: true,
    },
  ];
}

export type ServiceRecord = {
  id: string;
  title: string;
  description: string;
  icon: string;
  tags: string[];
  order: number;
  published: boolean;
};

export async function getServices(): Promise<ServiceRecord[]> {
  try {
    const rows = await db.service.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    if (rows.length > 0) {
      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        icon: row.icon,
        tags: (() => {
          try {
            const parsed = JSON.parse(row.tags);
            return Array.isArray(parsed) ? parsed.map(String) : [];
          } catch {
            return [];
          }
        })(),
        order: row.order,
        published: row.published,
      }));
    }
  } catch {
    // fallback below
  }
  return [...services].map((service, index) => ({
    id: `service-${index}`,
    title: service.title,
    description: service.description,
    icon: "",
    tags: [...service.tags],
    order: index,
    published: true,
  }));
}
