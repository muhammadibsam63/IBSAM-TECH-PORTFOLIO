import { db } from "./db";

/**
 * CV content shown on the public /cv page and editable in the command centre.
 * Every value is real: it comes from the profile, the verified projects, the
 * stored certificates or the reviewed defaults below.
 */

export type CvSkillGroup = { label: string; items: string };
export type CvEducationEntry = { title: string; detail: string; period: string };

export type CvContent = {
  summary: string;
  objective: string;
  availability: string;
  internship: string;
  skills: CvSkillGroup[];
  education: CvEducationEntry[];
  projectSlugs: string[];
  certificateIds: string[];
};

export const cvDefaults: CvContent = {
  summary:
    "Full-stack web developer building responsive, interactive web applications with React, Next.js, Node.js, Express and modern databases. Eleven live projects shipped across front-end, e-commerce, 3D and full-stack work. Currently a college student, trained in web development at Saylani Mass IT Training (SMIT), and seeking an internship or entry-level full-stack role.",
  objective:
    "Find an internship or entry-level full-stack role where I can work on production applications, learn from a senior team and keep building in public. I want to grow in React and Next.js engineering while taking on real backend and database work.",
  availability: "Open to internship opportunities",
  internship:
    "Available for internships and entry-level full-stack roles in Karachi or remote. Matric completed, currently a college student.",
  skills: [
    {
      label: "Frontend Engineering",
      items:
        "HTML5 · CSS3 · JavaScript (ES6+) · React.js · Next.js · Tailwind CSS · Bootstrap · React Router · Context API · Redux Toolkit · GSAP · Framer Motion",
    },
    {
      label: "Backend Engineering",
      items: "Node.js · Express.js · REST APIs · JWT · Middleware · CRUD · MVC · Bcrypt.js · Multer",
    },
    {
      label: "Database Systems",
      items: "MongoDB · Mongoose · PostgreSQL · Firebase · Database Design",
    },
    {
      label: "Core Concepts",
      items:
        "OOP · Promises · Async/Await · State Management · API Integration · Authentication · SSR · CSR",
    },
    {
      label: "Tools & Platforms",
      items: "Git · GitHub · VS Code · Postman · Vercel · Netlify · Cloudinary · MongoDB Atlas",
    },
  ],
  education: [
    {
      title: "Web Development — Saylani Mass IT Training (SMIT)",
      detail: "Front-end and back-end fundamentals, project-based training",
      period: "Completed",
    },
    {
      title: "College — current student",
      detail: "Studying alongside professional project work",
      period: "Ongoing",
    },
    {
      title: "Matriculation — completed",
      detail: "Secondary education",
      period: "Completed",
    },
  ],
  projectSlugs: [
    "freelancehub-x",
    "trimora-traders",
    "aerotrip",
    "skillforge-pro",
    "luxury-stay",
    "luxora-watches",
    "nova-store",
    "nexora",
    "hcm-lite",
  ],
  certificateIds: [],
};

function mergeList<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) && value.length > 0 ? (value as T[]) : fallback;
}

export async function getCvContent(): Promise<CvContent> {
  try {
    const row = await db.siteContent.findUnique({ where: { key: "cv" } });
    if (!row) return cvDefaults;
    const parsed = JSON.parse(row.value) as Partial<CvContent>;
    return {
      ...cvDefaults,
      ...parsed,
      skills: mergeList(parsed.skills, cvDefaults.skills),
      education: mergeList(parsed.education, cvDefaults.education),
      projectSlugs: mergeList(parsed.projectSlugs, cvDefaults.projectSlugs),
      certificateIds: Array.isArray(parsed.certificateIds) ? parsed.certificateIds : [],
    };
  } catch {
    return cvDefaults;
  }
}

/* Textarea formats: one entry per line, fields split by "|". */

export function parseSkillLines(value: string): CvSkillGroup[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(":");
      return {
        label: label.trim(),
        items: rest.join(":").trim(),
      };
    })
    .filter((group) => group.label && group.items);
}

export function formatSkillLines(groups: CvSkillGroup[]): string {
  return groups.map((group) => `${group.label}: ${group.items}`).join("\n");
}

export function parseEducationLines(value: string): CvEducationEntry[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, detail, period] = line.split("|").map((part) => part.trim());
      return { title: title ?? "", detail: detail ?? "", period: period ?? "" };
    })
    .filter((entry) => entry.title);
}

export function formatEducationLines(entries: CvEducationEntry[]): string {
  return entries
    .map((entry) => [entry.title, entry.detail, entry.period].filter(Boolean).join(" | "))
    .join("\n");
}
