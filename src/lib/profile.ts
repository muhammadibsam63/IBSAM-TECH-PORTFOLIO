import { db } from "./db";
import { site } from "./content";
import { portraitSrc } from "./assets";

export type ProfileData = {
  fullName: string;
  brand: string;
  title: string;
  location: string;
  shortBio: string;
  longBio: string;
  email: string;
  phone: string;
  whatsapp: string;
  github: string;
  instagram: string;
  linkedin: string;
  availability: boolean;
  availabilityText: string;
  portraitUrl: string;
  portraitFocus: string;
  heroHeading: string;
  heroIntro: string;
  statProjects: string;
  statHackathons: string;
  statTraining: string;
  updatedAt: Date | null;
};

export const profileDefaults: ProfileData = {
  fullName: "Muhammad Ibsam",
  brand: "IBSAM® TECH",
  title: "Full-Stack Web Developer",
  location: "Karachi, Pakistan",
  shortBio:
    "Full-stack web developer from Karachi building responsive, interactive and reliable web applications.",
  longBio:
    "I am Muhammad Ibsam, a full-stack web developer from Karachi. I build interfaces that feel considered and back them with real application logic. My work sits between design and engineering: React and Next.js on the client, Node.js, Express and databases on the server.",
  email: site.email,
  phone: site.phone,
  whatsapp: site.whatsapp,
  github: site.github,
  instagram: site.instagram,
  linkedin: site.linkedin,
  availability: true,
  availabilityText: "Open to internship opportunities",
  portraitUrl: "",
  portraitFocus: "center",
  heroHeading: "MUHAMMAD\nIBSAM",
  heroIntro: site.tagline,
      statProjects: "11",
  statHackathons: "02",
  statTraining: "SMIT",
  updatedAt: null,
};

function withFallback(row: Partial<ProfileData> | null): ProfileData {
  const merged = { ...profileDefaults, ...(row ?? {}) } as ProfileData;
  for (const key of Object.keys(profileDefaults) as (keyof ProfileData)[]) {
    const value = merged[key];
    if (typeof value === "string" && value.trim() === "") {
      // An explicitly blank optional portrait is valid; everything else falls back.
      if (key !== "portraitUrl") {
        (merged[key] as string) = profileDefaults[key] as string;
      }
    }
  }
  return merged;
}

/** Single source of truth for identity, contact channels and availability. */
export async function getProfile(): Promise<ProfileData> {
  try {
    const row = await db.profile.findUnique({ where: { id: "main" } });
    return withFallback(row as Partial<ProfileData> | null);
  } catch {
    return profileDefaults;
  }
}

export function portraitFor(profile: ProfileData): string | null {
  if (profile.portraitUrl.trim()) return profile.portraitUrl.trim();
  return portraitSrc();
}

export function whatsappUrl(profile: ProfileData) {
  const digits = profile.whatsapp.replace(/[^0-9]/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

export { focalToPosition, focalParts } from "./images";

export type CvRecord = { id: string; filename: string; url: string; size: number; createdAt: Date };

export async function getActiveCv(): Promise<CvRecord | null> {
  try {
    const active = await db.cvDocument.findFirst({
      where: { active: true },
      orderBy: { createdAt: "desc" },
    });
    if (active) return active;
    return await db.cvDocument.findFirst({ orderBy: { createdAt: "desc" } });
  } catch {
    return null;
  }
}

export const FALLBACK_CV = "/cv/Muhammad-Ibsam-CV.pdf";

export type SettingsData = {
  siteUrl: string;
  metaTitle: string;
  metaDescription: string;
  footerNote: string;
};

export const settingsDefaults: SettingsData = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ibsam-tech.vercel.app",
  metaTitle: "IBSAM® TECH — Full-Stack Web Developer",
  metaDescription: site.description,
  footerNote: "Next.js / React / Three.js / GSAP",
};

export async function getSettings(): Promise<SettingsData> {
  try {
    const row = await db.siteContent.findUnique({ where: { key: "settings" } });
    if (!row) return settingsDefaults;
    return { ...settingsDefaults, ...(JSON.parse(row.value) as Partial<SettingsData>) };
  } catch {
    return settingsDefaults;
  }
}
