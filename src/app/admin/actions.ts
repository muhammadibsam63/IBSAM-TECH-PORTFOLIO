"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { removeUpload, storeUpload } from "@/lib/storage";
import {
  SESSION_COOKIE,
  createSessionToken,
  requireSession,
  sessionCookieOptions,
  getSession,
  type AdminSession,
} from "@/lib/auth";
import { getContent, aboutContentDefaults, homeContentDefaults } from "@/lib/queries";
import { parseGallery } from "@/lib/images";
import { profileDefaults, settingsDefaults } from "@/lib/profile";
import {
  formatEducationLines,
  formatSkillLines,
  getCvContent,
  parseEducationLines,
  parseSkillLines,
} from "@/lib/cv";
import { isLabKey, LAB_CATEGORIES } from "@/lib/lab";

function refresh() {
  revalidatePath("/", "layout");
}

async function logActivity(action: string, entity = "", detail = "") {
  const session = await getSession().catch(() => null);
  await db.activityLog
    .create({
      data: { action, entity, detail, adminEmail: session?.email ?? "unknown" },
    })
    .catch(() => undefined);
}

function text(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}

function listFrom(data: FormData, key: string) {
  return text(data, key)
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const PROJECT_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

/**
 * Stores an uploaded project image (Vercel Blob when configured, otherwise
 * /public/uploads), records it in the media library and returns its public URL
 * (or null when the file is unusable).
 */
async function writeProjectImage(entry: FormDataEntryValue | null): Promise<string | null> {
  if (!(entry instanceof File) || entry.size === 0) return null;
  if (!PROJECT_IMAGE_TYPES.has(entry.type)) return null;
  if (entry.size > 6 * 1024 * 1024) return null;

  const safeName = entry.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase() || "image";
  const filename = `${Date.now()}-${safeName}`;
  const url = await storeUpload(entry, filename);
  await db.mediaAsset
    .create({ data: { filename, url, size: entry.size, mime: entry.type } })
    .catch(() => undefined);

  return url;
}

/* -------------------------------------------------------------------------- */
/*  AUTH                                                                      */
/* -------------------------------------------------------------------------- */

export type LoginState = { error?: string };

/** Compares the typed credentials with ADMIN_EMAIL / ADMIN_PASSWORD. */
function matchesEnvAdmin(email: string, password: string) {
  const envEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD ?? "";
  if (!envEmail || !envPassword) return false;

  const emailOk = safeEqual(email, envEmail);
  const passwordOk = safeEqual(password, envPassword);
  return emailOk && passwordOk;
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/* Simple in-memory login throttle: five failures per address per ten minutes. */
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
const loginFailures = new Map<string, { count: number; first: number }>();

function isThrottled(key: string) {
  const record = loginFailures.get(key);
  if (!record) return false;
  if (Date.now() - record.first > LOGIN_WINDOW_MS) {
    loginFailures.delete(key);
    return false;
  }
  return record.count >= LOGIN_MAX_FAILURES;
}

function recordFailure(key: string) {
  const now = Date.now();
  const record = loginFailures.get(key);
  if (!record || now - record.first > LOGIN_WINDOW_MS) {
    loginFailures.set(key, { count: 1, first: now });
    return;
  }
  record.count += 1;
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const requestHeaders = await headers();
  const address = (requestHeaders.get("x-forwarded-for") ?? "local")
    .split(",")[0]
    .trim()
    .slice(0, 60);
  const throttleKey = `${address}:${email}`;

  if (isThrottled(throttleKey)) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }

  const admin = await db.admin.findUnique({ where: { email } }).catch(() => null);

  let session: AdminSession | null = null;

  if (admin) {
    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      recordFailure(throttleKey);
      return { error: "Those credentials do not match an admin account." };
    }
    session = { sub: admin.id, email: admin.email, name: admin.name };
    await db.admin
      .update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } })
      .catch(() => undefined);
  } else if (matchesEnvAdmin(email, password)) {
    // First run (or an empty database): sign in with the credentials from the
    // environment, then store the hashed password so later edits persist it.
    const passwordHash = await bcrypt.hash(password, 12);
    const created = await db.admin
      .upsert({
        where: { email },
        update: { lastLoginAt: new Date() },
        create: { email, name: "Muhammad Ibsam", passwordHash, lastLoginAt: new Date() },
      })
      .catch(() => null);
    session = {
      sub: created?.id ?? "env-admin",
      email,
      name: created?.name ?? "Muhammad Ibsam",
    };
  } else {
    recordFailure(throttleKey);
    return { error: "Those credentials do not match an admin account." };
  }

  loginFailures.delete(throttleKey);

  let token: string;
  try {
    token = await createSessionToken(session);
  } catch {
    return { error: "AUTH_SECRET is missing. Add it to .env.local and restart the server." };
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions);

  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* -------------------------------------------------------------------------- */
/*  PROJECTS                                                                  */
/* -------------------------------------------------------------------------- */

export async function saveProjectAction(formData: FormData) {
  await requireSession();

  const id = text(formData, "id");
  const title = text(formData, "title");
  if (!title) return;

  const slug = slugify(text(formData, "slug") || title);

  // Uploaded files take precedence over hand-typed paths.
  const uploadedThumbnail = await writeProjectImage(formData.get("thumbnailFile"));
  const uploadedGallery: string[] = [];
  for (const entry of formData.getAll("galleryFiles")) {
    const url = await writeProjectImage(entry);
    if (url) uploadedGallery.push(url);
  }

  const gallery = [...listFrom(formData, "gallery"), ...uploadedGallery];
  const thumbnail =
    uploadedThumbnail ||
    listFrom(formData, "thumbnail")[0] ||
    text(formData, "thumbnail") ||
    gallery[0] ||
    "";

  const data = {
    slug,
    title,
    subtitle: text(formData, "subtitle"),
    description: text(formData, "description"),
    overview: text(formData, "overview"),
    purpose: text(formData, "purpose"),
    problem: text(formData, "problem"),
    features: JSON.stringify(listFrom(formData, "features")),
    technologies: JSON.stringify(listFrom(formData, "technologies")),
    category: text(formData, "category") || "Frontend",
    thumbnail,
    gallery: JSON.stringify(gallery.length > 0 ? gallery : thumbnail ? [thumbnail] : []),
    liveUrl: text(formData, "liveUrl"),
    githubUrl: text(formData, "githubUrl"),
    year: text(formData, "year") || String(new Date().getFullYear()),
    deployment: text(formData, "deployment"),
    seoTitle: text(formData, "seoTitle"),
    seoDescription: text(formData, "seoDescription"),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    order: Number(text(formData, "order") || 0),
  };

  if (id) {
    await db.project.update({ where: { id }, data });
  } else {
    await db.project.upsert({ where: { slug }, update: data, create: data });
  }

  refresh();
  redirect("/admin/projects");
}

export async function toggleProjectPublished(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const project = await db.project.findUnique({ where: { id } });
  if (!project) return;
  await db.project.update({
    where: { id },
    data: { published: !project.published },
  });
  refresh();
  revalidatePath("/admin/projects");
}

export async function toggleProjectFeatured(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const project = await db.project.findUnique({ where: { id } });
  if (!project) return;
  await db.project.update({
    where: { id },
    data: { featured: !project.featured },
  });
  refresh();
  revalidatePath("/admin/projects");
}

export async function moveProjectAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;

  const projects = await db.project.findMany({ orderBy: [{ order: "asc" }] });
  const index = projects.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= projects.length) return;

  [projects[index], projects[target]] = [projects[target], projects[index]];
  await db.$transaction(
    projects.map((item, position) =>
      db.project.update({ where: { id: item.id }, data: { order: position } }),
    ),
  );

  refresh();
  revalidatePath("/admin/projects");
  revalidatePath("/");
}

export async function reorderGalleryAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const index = Number(text(formData, "index"));
  const direction = text(formData, "direction");
  if (!id || !Number.isInteger(index)) return;

  const project = await db.project.findUnique({ where: { id } });
  if (!project) return;

  const gallery = parseGallery(project.gallery);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || index >= gallery.length || target < 0 || target >= gallery.length) return;

  [gallery[index], gallery[target]] = [gallery[target], gallery[index]];

  await db.project.update({
    where: { id },
    data: { gallery: JSON.stringify(gallery), thumbnail: project.thumbnail || gallery[0] || "" },
  });

  refresh();
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${id}`);
}

export async function deleteProjectAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return;
  await db.project.delete({ where: { id } }).catch(() => undefined);
  refresh();
  redirect("/admin/projects");
}

export async function duplicateProjectAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return;

  const project = await db.project.findUnique({ where: { id } });
  if (!project) return;

  let slug = `${project.slug}-copy`;
  let suffix = 2;
  while (await db.project.findUnique({ where: { slug } })) {
    slug = `${project.slug}-copy-${suffix}`;
    suffix += 1;
  }

  await db.project.create({
    data: {
      slug,
      title: `${project.title} (Copy)`,
      subtitle: project.subtitle,
      description: project.description,
      problem: project.problem,
      purpose: project.purpose,
      overview: project.overview,
      features: project.features,
      technologies: project.technologies,
      category: project.category,
      thumbnail: project.thumbnail,
      gallery: project.gallery,
      liveUrl: project.liveUrl,
      githubUrl: project.githubUrl,
      year: project.year,
      deployment: project.deployment,
      seoTitle: project.seoTitle,
      seoDescription: project.seoDescription,
      featured: false,
      published: false,
      order: project.order + 1,
    },
  });

  refresh();
  revalidatePath("/admin/projects");
  await logActivity("Project duplicated", "project", project.title);
  redirect("/admin/projects");
}

/* -------------------------------------------------------------------------- */
/*  SKILLS                                                                    */
/* -------------------------------------------------------------------------- */

export async function saveSkillAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const name = text(formData, "name");
  if (!name) return;

  const data = {
    name,
    group: text(formData, "group") || "Frontend Engineering",
    tier: text(formData, "tier") || "familiar",
    summary: text(formData, "summary"),
    usage: text(formData, "usage"),
    icon: text(formData, "icon"),
    related: JSON.stringify(listFrom(formData, "related")),
    relatedProjects: JSON.stringify(listFrom(formData, "relatedProjects")),
    order: Number(text(formData, "order") || 0),
    published: formData.get("published") !== null ? formData.get("published") === "on" : true,
  };

  if (id) {
    await db.skill.update({ where: { id }, data });
  } else {
    await db.skill.create({ data });
  }

  refresh();
  revalidatePath("/skills");
  revalidatePath("/");
  revalidatePath("/admin/skills");
  await logActivity(id ? "Skill updated" : "Skill added", "skill", name);
}

export async function moveSkillAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;

  const skill = await db.skill.findUnique({ where: { id } });
  if (!skill) return;

  const siblings = await db.skill.findMany({
    where: { group: skill.group },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  const index = siblings.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= siblings.length) return;

  [siblings[index], siblings[target]] = [siblings[target], siblings[index]];
  await db.$transaction(
    siblings.map((item, position) =>
      db.skill.update({ where: { id: item.id }, data: { order: position } }),
    ),
  );

  refresh();
  revalidatePath("/skills");
  revalidatePath("/");
  revalidatePath("/admin/skills");
}

export async function deleteSkillAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return;
  const skill = await db.skill.findUnique({ where: { id } }).catch(() => null);
  await db.skill.delete({ where: { id } }).catch(() => undefined);
  refresh();
  revalidatePath("/skills");
  revalidatePath("/");
  revalidatePath("/admin/skills");
  await logActivity("Skill deleted", "skill", skill?.name ?? id);
}

/* -------------------------------------------------------------------------- */
/*  EXPERIENCE                                                                */
/* -------------------------------------------------------------------------- */

export async function saveExperienceAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const title = text(formData, "title");
  if (!title) return;

  const data = {
    title,
    organisation: text(formData, "organisation"),
    description: text(formData, "description"),
    details: text(formData, "details"),
    category: text(formData, "category") || "Milestone",
    period: text(formData, "period"),
    order: Number(text(formData, "order") || 0),
    published: formData.get("published") !== null ? formData.get("published") === "on" : true,
  };

  if (id) {
    await db.experience.update({ where: { id }, data });
  } else {
    await db.experience.create({ data });
  }

  refresh();
  revalidatePath("/experience");
  revalidatePath("/admin/experience");
  await logActivity(id ? "Milestone updated" : "Milestone added", "experience", title);
}

export async function moveExperienceAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;

  const items = await db.experience.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) return;

  [items[index], items[target]] = [items[target], items[index]];
  await db.$transaction(
    items.map((item, position) =>
      db.experience.update({ where: { id: item.id }, data: { order: position } }),
    ),
  );

  refresh();
  revalidatePath("/experience");
  revalidatePath("/admin/experience");
}

export async function deleteExperienceAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return;
  const item = await db.experience.findUnique({ where: { id } }).catch(() => null);
  await db.experience.delete({ where: { id } }).catch(() => undefined);
  refresh();
  revalidatePath("/experience");
  revalidatePath("/admin/experience");
  await logActivity("Milestone deleted", "experience", item?.title ?? id);
}

/* -------------------------------------------------------------------------- */
/*  LAB                                                                       */
/* -------------------------------------------------------------------------- */

export async function saveLabExperimentAction(formData: FormData) {
  await requireSession();

  const id = text(formData, "id");
  const key = text(formData, "key");
  const title = text(formData, "title");
  if (!title) return;

  if (!isLabKey(key)) {
    redirect("/admin/lab?error=key");
  }

  const requestedCategory = text(formData, "category");
  const category = (LAB_CATEGORIES as readonly string[]).includes(requestedCategory)
    ? requestedCategory
    : "3D Objects";

  const uploaded = await writeProjectImage(formData.get("previewFile"));

  const data = {
    key,
    title,
    description: text(formData, "description"),
    category,
    previewImage: uploaded || text(formData, "previewImage"),
    published: formData.get("published") === "on",
    enabled: formData.get("enabled") === "on",
    order: Number(text(formData, "order") || 0),
  };

  if (id) {
    const clash = await db.labExperiment.findUnique({ where: { key } });
    if (clash && clash.id !== id) redirect("/admin/lab?error=duplicate");
    await db.labExperiment.update({ where: { id }, data });
  } else {
    await db.labExperiment.upsert({ where: { key }, update: data, create: data });
  }

  refresh();
  revalidatePath("/lab");
  revalidatePath("/admin/lab");
  await logActivity(id ? "Experiment updated" : "Experiment added", "lab", title);
  redirect("/admin/lab?saved=1");
}

export async function toggleLabPublishedAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const experiment = await db.labExperiment.findUnique({ where: { id } });
  if (!experiment) return;
  await db.labExperiment.update({
    where: { id },
    data: { published: !experiment.published },
  });
  refresh();
  revalidatePath("/lab");
  revalidatePath("/admin/lab");
}

export async function toggleLabEnabledAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const experiment = await db.labExperiment.findUnique({ where: { id } });
  if (!experiment) return;
  await db.labExperiment.update({
    where: { id },
    data: { enabled: !experiment.enabled },
  });
  refresh();
  revalidatePath("/lab");
  revalidatePath("/admin/lab");
}

export async function moveLabExperimentAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;

  const items = await db.labExperiment.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) return;

  [items[index], items[target]] = [items[target], items[index]];
  await db.$transaction(
    items.map((item, position) =>
      db.labExperiment.update({ where: { id: item.id }, data: { order: position } }),
    ),
  );

  refresh();
  revalidatePath("/lab");
  revalidatePath("/admin/lab");
}

export async function deleteLabExperimentAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return;
  const experiment = await db.labExperiment.findUnique({ where: { id } }).catch(() => null);
  await db.labExperiment.delete({ where: { id } }).catch(() => undefined);
  refresh();
  revalidatePath("/lab");
  revalidatePath("/admin/lab");
  await logActivity("Experiment deleted", "lab", experiment?.title ?? id);
}

/* -------------------------------------------------------------------------- */
/*  MESSAGES                                                                  */
/* -------------------------------------------------------------------------- */

export async function updateMessageAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const intent = text(formData, "intent");
  if (!id) return;

  if (intent === "delete") {
    await db.message.delete({ where: { id } }).catch(() => undefined);
    revalidatePath("/admin/messages");
    redirect("/admin/messages");
  }

  if (intent === "read") {
    await db.message.update({ where: { id }, data: { read: true } });
  }
  if (intent === "unread") {
    await db.message.update({ where: { id }, data: { read: false } });
  }
  if (intent === "archive") {
    await db.message.update({ where: { id }, data: { archived: true, read: true } });
  }
  if (intent === "restore") {
    await db.message.update({ where: { id }, data: { archived: false } });
  }

  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${id}`);
}

export async function markAllReadAction() {
  await requireSession();
  await db.message.updateMany({ where: { read: false }, data: { read: true } });
  await db.notification.updateMany({ where: { read: false }, data: { read: true } });
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

/* -------------------------------------------------------------------------- */
/*  NOTIFICATIONS                                                             */
/* -------------------------------------------------------------------------- */

export async function clearNotificationsAction() {
  await requireSession();
  await db.notification.deleteMany({});
  revalidatePath("/admin");
}

/* -------------------------------------------------------------------------- */
/*  MEDIA                                                                     */
/* -------------------------------------------------------------------------- */

const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"]);
const MAX_BYTES = 4 * 1024 * 1024;

export async function uploadMediaAction(formData: FormData) {
  await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return;

  if (!ALLOWED.has(file.type)) {
    redirect("/admin/media?error=type");
  }
  if (file.size > MAX_BYTES) {
    redirect("/admin/media?error=size");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
  const filename = `${Date.now()}-${safeName}`;
  const url = await storeUpload(file, filename);

  await db.mediaAsset.create({
    data: {
      filename,
      url,
      size: file.size,
      mime: file.type,
    },
  });

  revalidatePath("/admin/media");
  redirect("/admin/media");
}

export async function deleteMediaAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const asset = await db.mediaAsset.findUnique({ where: { id } });
  if (!asset) return;

  await db.mediaAsset.delete({ where: { id } }).catch(() => undefined);

  await removeUpload(asset.url);

  revalidatePath("/admin/media");
}

export async function renameMediaAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const requested = text(formData, "filename")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/^-+/, "");
  if (!id || !requested) return;

  const asset = await db.mediaAsset.findUnique({ where: { id } });
  if (!asset) return;

  let url = asset.url;
  // Local files can be renamed on disk. Vercel Blob URLs are immutable, so for
  // those only the display name changes and the public URL stays valid.
  if (url.startsWith("/uploads/")) {
    const { rename } = await import("node:fs/promises");
    const path = await import("node:path");
    const dir = path.join(process.cwd(), "public", "uploads");
    try {
      await rename(path.join(dir, url.slice("/uploads/".length)), path.join(dir, requested));
      url = `/uploads/${requested}`;
    } catch {
      // Missing or locked file: keep the working URL.
    }
  }

  await db.mediaAsset.update({ where: { id }, data: { filename: requested, url } });
  revalidatePath("/admin/media");
  await logActivity("Media renamed", "media", requested);
}

/* -------------------------------------------------------------------------- */
/*  CONTENT                                                                   */
/* -------------------------------------------------------------------------- */

export async function saveContentAction(formData: FormData) {
  await requireSession();

  const [home, about] = await Promise.all([
    getContent("home", homeContentDefaults),
    getContent("about", aboutContentDefaults),
  ]);

  const nextHome = {
    ...home,
    availability: text(formData, "home.availability") || home.availability,
    role: text(formData, "home.role") || home.role,
    intro: text(formData, "home.intro") || home.intro,
    statement: text(formData, "home.statement") || home.statement,
    ctaTitle: text(formData, "home.ctaTitle") || home.ctaTitle,
  };

  const nextAbout = {
    ...about,
    bio: text(formData, "about.bio") || about.bio,
    philosophy: text(formData, "about.philosophy") || about.philosophy,
    goals: text(formData, "about.goals") || about.goals,
  };

  await db.contentVersion.createMany({
    data: [
      { key: "home", value: JSON.stringify(home) },
      { key: "about", value: JSON.stringify(about) },
    ],
  }).catch(() => undefined);

  await db.siteContent.upsert({
    where: { key: "home" },
    update: { value: JSON.stringify(nextHome) },
    create: { key: "home", value: JSON.stringify(nextHome) },
  });

  await db.siteContent.upsert({
    where: { key: "about" },
    update: { value: JSON.stringify(nextAbout) },
    create: { key: "about", value: JSON.stringify(nextAbout) },
  });

  refresh();
  await logActivity("Content updated", "home, about", "Home and about copy saved");
  revalidatePath("/admin/content");
  redirect("/admin/content?saved=1");
}

/* -------------------------------------------------------------------------- */
/*  PROFILE                                                                   */
/* -------------------------------------------------------------------------- */

export type ActionResult = { ok: boolean; message: string };

/* -------------------------------------------------------------------------- */
/*  PROJECTS — result-style delete for the premium modal                       */
/* -------------------------------------------------------------------------- */

export async function deleteProjectResultAction(formData: FormData): Promise<ActionResult> {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return { ok: false, message: "Missing project id." };
  const project = await db.project.findUnique({ where: { id } }).catch(() => null);
  if (!project) return { ok: false, message: "Project not found." };
  await db.project.delete({ where: { id } }).catch(() => undefined);
  refresh();
  await logActivity("Project deleted", "project", project.title);
  return { ok: true, message: `“${project.title}” was deleted.` };
}

/* -------------------------------------------------------------------------- */
/*  EDUCATION                                                                  */
/* -------------------------------------------------------------------------- */

export async function saveEducationAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const institution = text(formData, "institution");
  if (!institution) return;

  const data = {
    institution,
    qualification: text(formData, "qualification"),
    field: text(formData, "field"),
    period: text(formData, "period"),
    grade: text(formData, "grade"),
    description: text(formData, "description"),
    current: formData.get("current") === "on",
    order: Number(text(formData, "order") || 0),
    published: formData.get("published") !== null ? formData.get("published") === "on" : true,
  };

  if (id) {
    await db.education.update({ where: { id }, data });
  } else {
    await db.education.create({ data });
  }

  refresh();
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/admin/education");
  await logActivity(id ? "Education updated" : "Education added", "education", institution);
}

export async function moveEducationAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;
  const items = await db.education.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) return;
  [items[index], items[target]] = [items[target], items[index]];
  await db.$transaction(items.map((item, position) => db.education.update({ where: { id: item.id }, data: { order: position } })));
  refresh();
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/admin/education");
}

export async function deleteEducationResultAction(formData: FormData): Promise<ActionResult> {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return { ok: false, message: "Missing record id." };
  const item = await db.education.findUnique({ where: { id } }).catch(() => null);
  await db.education.delete({ where: { id } }).catch(() => undefined);
  refresh();
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/admin/education");
  await logActivity("Education deleted", "education", item?.institution ?? id);
  return { ok: true, message: `“${item?.institution ?? "Record"}” was deleted.` };
}

/* -------------------------------------------------------------------------- */
/*  SERVICES                                                                   */
/* -------------------------------------------------------------------------- */

export async function saveServiceAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const title = text(formData, "title");
  if (!title) return;

  const data = {
    title,
    description: text(formData, "description"),
    icon: text(formData, "icon"),
    tags: JSON.stringify(listFrom(formData, "tags")),
    order: Number(text(formData, "order") || 0),
    published: formData.get("published") !== null ? formData.get("published") === "on" : true,
  };

  if (id) {
    await db.service.update({ where: { id }, data });
  } else {
    await db.service.create({ data });
  }

  refresh();
  revalidatePath("/services");
  revalidatePath("/");
  revalidatePath("/admin/services");
  await logActivity(id ? "Service updated" : "Service added", "service", title);
}

export async function moveServiceAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;
  const items = await db.service.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) return;
  [items[index], items[target]] = [items[target], items[index]];
  await db.$transaction(items.map((item, position) => db.service.update({ where: { id: item.id }, data: { order: position } })));
  refresh();
  revalidatePath("/services");
  revalidatePath("/");
  revalidatePath("/admin/services");
}

export async function deleteServiceResultAction(formData: FormData): Promise<ActionResult> {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return { ok: false, message: "Missing record id." };
  const item = await db.service.findUnique({ where: { id } }).catch(() => null);
  await db.service.delete({ where: { id } }).catch(() => undefined);
  refresh();
  revalidatePath("/services");
  revalidatePath("/");
  revalidatePath("/admin/services");
  await logActivity("Service deleted", "service", item?.title ?? id);
  return { ok: true, message: `“${item?.title ?? "Record"}” was deleted.` };
}

/* -------------------------------------------------------------------------- */
/*  ADMIN SECURITY                                                             */
/* -------------------------------------------------------------------------- */

export async function changePasswordAction(formData: FormData) {
  await requireSession();
  const session = await getSession();
  if (!session) return;
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!current || !next || next !== confirm) {
    redirect("/admin/security?error=mismatch");
  }
  if (next.length < 10) {
    redirect("/admin/security?error=short");
  }
  const admin = await db.admin.findUnique({ where: { id: session.sub } });
  if (!admin) return;
  const valid = await bcrypt.compare(current, admin.passwordHash);
  if (!valid) redirect("/admin/security?error=current");
  const hash = await bcrypt.hash(next, 12);
  await db.admin.update({ where: { id: admin.id }, data: { passwordHash: hash } });
  await logActivity("Admin password changed", "admin", admin.email);
  redirect("/admin/security?saved=1");
}

export async function saveProfileAction(formData: FormData) {
  await requireSession();

  const data = {
    fullName: text(formData, "fullName") || profileDefaults.fullName,
    brand: text(formData, "brand") || profileDefaults.brand,
    title: text(formData, "title") || profileDefaults.title,
    location: text(formData, "location") || profileDefaults.location,
    shortBio: text(formData, "shortBio") || profileDefaults.shortBio,
    longBio: text(formData, "longBio") || profileDefaults.longBio,
    email: text(formData, "email") || profileDefaults.email,
    phone: text(formData, "phone") || profileDefaults.phone,
    whatsapp: text(formData, "whatsapp") || profileDefaults.whatsapp,
    github: text(formData, "github") || profileDefaults.github,
    instagram: text(formData, "instagram") || profileDefaults.instagram,
    linkedin: text(formData, "linkedin") || profileDefaults.linkedin,
    availability: formData.get("availability") === "on",
    availabilityText: text(formData, "availabilityText") || profileDefaults.availabilityText,
    heroHeading: text(formData, "heroHeading") || profileDefaults.heroHeading,
    heroIntro: text(formData, "heroIntro") || profileDefaults.heroIntro,
    statProjects: text(formData, "statProjects") || profileDefaults.statProjects,
    statHackathons: text(formData, "statHackathons") || profileDefaults.statHackathons,
    statTraining: text(formData, "statTraining") || profileDefaults.statTraining,
  };

  await db.profile.upsert({
    where: { id: "main" },
    update: data,
    create: { id: "main", ...data },
  });

  refresh();
  await logActivity("Profile updated", "profile", "Identity and availability saved");
  revalidatePath("/admin/profile");
  redirect("/admin/profile?saved=1");
}

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function uploadPortraitAction(formData: FormData) {
  await requireSession();
  const file = formData.get("portrait");
  const focus = text(formData, "portraitFocus") || "center";

  if (!(file instanceof File) || file.size === 0) {
    redirect("/admin/profile?error=missing");
  }
  if (!IMAGE_TYPES.has(file.type)) {
    redirect("/admin/profile?error=type");
  }
  if (file.size > 6 * 1024 * 1024) {
    redirect("/admin/profile?error=size");
  }

  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const filename = `portrait-${Date.now()}.${extension}`;
  const url = await storeUpload(file, filename);

  const previous = await db.profile.findUnique({ where: { id: "main" } }).catch(() => null);
  const data = { portraitUrl: url, portraitFocus: focus };
  await db.profile.upsert({
    where: { id: "main" },
    update: data,
    create: { id: "main", ...data },
  });
  await db.mediaAsset.create({
    data: { filename, url, size: file.size, mime: file.type },
  });

  if (previous?.portraitUrl && previous.portraitUrl !== url) {
    await removeUpload(previous.portraitUrl);
  }

  refresh();
  await logActivity("Portrait replaced", "profile", filename);
  redirect("/admin/profile?saved=1");
}

export async function removePortraitAction() {
  await requireSession();
  const profile = await db.profile.findUnique({ where: { id: "main" } }).catch(() => null);
  await removeUpload(profile?.portraitUrl);
  await db.profile.upsert({
    where: { id: "main" },
    update: { portraitUrl: "" },
    create: { id: "main", portraitUrl: "" },
  });
  refresh();
  await logActivity("Portrait removed", "profile");
  revalidatePath("/admin/profile");
}

/* -------------------------------------------------------------------------- */
/*  CV                                                                        */
/* -------------------------------------------------------------------------- */

export async function uploadCvAction(formData: FormData) {
  await requireSession();
  const file = formData.get("cv");

  if (!(file instanceof File) || file.size === 0) redirect("/admin/cv?error=missing");
  if (file.type !== "application/pdf") redirect("/admin/cv?error=type");
  if (file.size > 8 * 1024 * 1024) redirect("/admin/cv?error=size");

  const filename = `cv-${Date.now()}.pdf`;
  const url = await storeUpload(file, filename);

  await db.cvDocument.updateMany({ data: { active: false } }).catch(() => undefined);
  await db.cvDocument.create({
    data: { filename, url, size: file.size, active: true },
  });

  refresh();
  revalidatePath("/cv");
  await logActivity("CV uploaded", "cv", filename);
  redirect("/admin/cv?saved=1");
}

export async function saveCvContentAction(formData: FormData) {
  await requireSession();

  const previous = await getCvContent();
  const skills = parseSkillLines(text(formData, "skills"));
  const education = parseEducationLines(text(formData, "education"));

  const next = {
    summary: text(formData, "summary") || previous.summary,
    objective: text(formData, "objective") || previous.objective,
    availability: text(formData, "availability") || previous.availability,
    internship: text(formData, "internship") || previous.internship,
    skills: skills.length > 0 ? skills : previous.skills,
    education: education.length > 0 ? education : previous.education,
    projectSlugs: formData.getAll("projectSlugs").map(String),
    certificateIds: formData.getAll("certificateIds").map(String),
  };

  await db.contentVersion
    .create({ data: { key: "cv", value: JSON.stringify(previous) } })
    .catch(() => undefined);

  await db.siteContent.upsert({
    where: { key: "cv" },
    update: { value: JSON.stringify(next) },
    create: { key: "cv", value: JSON.stringify(next) },
  });

  refresh();
  revalidatePath("/cv");
  revalidatePath("/admin/cv");
  await logActivity("CV content updated", "cv", "Resume sections saved");
  redirect("/admin/cv?saved=content");
}

export async function activateCvAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return;
  await db.cvDocument.updateMany({ data: { active: false } });
  await db.cvDocument.update({ where: { id }, data: { active: true } });
  refresh();
  revalidatePath("/cv");
  await logActivity("CV activated", "cv", id);
  revalidatePath("/admin/cv");
}

export async function deleteCvAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const record = await db.cvDocument.findUnique({ where: { id } });
  if (!record) return;
  await db.cvDocument.delete({ where: { id } }).catch(() => undefined);
  await removeUpload(record.url);
  refresh();
  revalidatePath("/cv");
  await logActivity("CV deleted", "cv", record.filename);
  revalidatePath("/admin/cv");
}

/* -------------------------------------------------------------------------- */
/*  SETTINGS                                                                  */
/* -------------------------------------------------------------------------- */

export async function saveSettingsAction(formData: FormData) {
  await requireSession();
  const current = await db.siteContent.findUnique({ where: { key: "settings" } }).catch(() => null);
  const previous = current ? JSON.parse(current.value) : {};
  const next = {
    ...settingsDefaults,
    ...previous,
    siteUrl: text(formData, "siteUrl") || settingsDefaults.siteUrl,
    metaTitle: text(formData, "metaTitle") || settingsDefaults.metaTitle,
    metaDescription: text(formData, "metaDescription") || settingsDefaults.metaDescription,
    footerNote: text(formData, "footerNote") || settingsDefaults.footerNote,
  };

  await db.contentVersion
    .create({ data: { key: "settings", value: current?.value ?? JSON.stringify(settingsDefaults) } })
    .catch(() => undefined);
  await db.siteContent.upsert({
    where: { key: "settings" },
    update: { value: JSON.stringify(next) },
    create: { key: "settings", value: JSON.stringify(next) },
  });

  refresh();
  await logActivity("Settings changed", "settings", "SEO and site identity saved");
  redirect("/admin/settings?saved=1");
}

/* -------------------------------------------------------------------------- */
/*  CONTENT VERSIONS                                                          */
/* -------------------------------------------------------------------------- */

export async function restoreContentVersionAction(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const version = await db.contentVersion.findUnique({ where: { id } });
  if (!version) return;

  await db.siteContent.upsert({
    where: { key: version.key },
    update: { value: version.value },
    create: { key: version.key, value: version.value },
  });

  refresh();
  await logActivity("Content restored", version.key, `Restored version ${id}`);
  revalidatePath("/admin/content");
}
