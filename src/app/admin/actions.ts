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
import { setFlash, hasFlash, describeActionError, isRedirectError } from "@/lib/flash";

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
 * /public/uploads) and records it in the media library. Never throws: an
 * unusable file or a storage failure comes back as a warning so the project
 * itself still saves instead of the whole submit silently dying.
 */
async function writeProjectImage(
  entry: FormDataEntryValue | null,
): Promise<{ url: string | null; warning?: string }> {
  if (!(entry instanceof File) || entry.size === 0) return { url: null };
  if (!PROJECT_IMAGE_TYPES.has(entry.type)) {
    return { url: null, warning: `“${entry.name}” is not a PNG, JPG, WebP, GIF or SVG image, so it was skipped.` };
  }
  if (entry.size > 4 * 1024 * 1024) {
    return { url: null, warning: `“${entry.name}” is larger than 4 MB, so it was skipped.` };
  }

  try {
    const safeName = entry.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase() || "image";
    const filename = `${Date.now()}-${safeName}`;
    const url = await storeUpload(entry, filename);
    await db.mediaAsset
      .create({ data: { filename, url, size: entry.size, mime: entry.type } })
      .catch(() => undefined);
    return { url };
  } catch (error) {
    return {
      url: null,
      warning: `Image upload failed (${describeActionError(error)}) The project was saved without that image.`,
    };
  }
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

async function loginActionImpl(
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

async function logoutActionImpl() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* -------------------------------------------------------------------------- */
/*  PROJECTS                                                                  */
/* -------------------------------------------------------------------------- */

export type ProjectFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

async function saveProjectActionImpl(
  _prev: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  await requireSession();

  const id = text(formData, "id");
  const title = text(formData, "title");
  const liveUrl = text(formData, "liveUrl");
  const githubUrl = text(formData, "githubUrl");
  const fieldErrors: Record<string, string> = {};

  if (!title) fieldErrors.title = "Enter a project title.";
  if (!liveUrl) {
    fieldErrors.liveUrl = "Enter the live project URL.";
  } else if (!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(liveUrl)) {
    fieldErrors.liveUrl = "Enter a full URL, starting with https://";
  }
  if (githubUrl && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(githubUrl)) {
    fieldErrors.githubUrl = "Enter a full URL, starting with https://";
  }
  const orderValue = Number(text(formData, "order") || 0);
  if (!Number.isFinite(orderValue)) fieldErrors.order = "Order must be a number.";

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Project not saved — fix the highlighted fields.", fieldErrors };
  }

  let slug = slugify(text(formData, "slug") || title) || "project";
  const warnings: string[] = [];

  try {
    // Slug conflicts: on create, auto-suffix instead of silently overwriting
    // the existing project (the old upsert did exactly that). On edit, a slug
    // owned by another project is a visible field error.
    const clash = await db.project.findUnique({ where: { slug } });
    if (clash && clash.id !== id) {
      if (id) {
        return {
          error: "Project not saved — that slug is already used.",
          fieldErrors: { slug: `Slug “${slug}” belongs to “${clash.title}”. Choose another.` },
        };
      }
      let suffix = 2;
      while (await db.project.findUnique({ where: { slug: `${slug}-${suffix}` } })) suffix += 1;
      warnings.push(`Slug “${slug}” was taken, so this project uses “${slug}-${suffix}”.`);
      slug = `${slug}-${suffix}`;
    }

    // Uploaded files take precedence over hand-typed paths. Upload problems
    // become warnings — they never kill the whole save.
    const thumbResult = await writeProjectImage(formData.get("thumbnailFile"));
    if (thumbResult.warning) warnings.push(thumbResult.warning);
    const uploadedGallery: string[] = [];
    for (const entry of formData.getAll("galleryFiles")) {
      const result = await writeProjectImage(entry);
      if (result.url) uploadedGallery.push(result.url);
      if (result.warning) warnings.push(result.warning);
    }

    const gallery = [...listFrom(formData, "gallery"), ...uploadedGallery];
    const thumbnail =
      thumbResult.url ||
      listFrom(formData, "thumbnail")[0] ||
      text(formData, "thumbnail") ||
      gallery[0] ||
      "";

    const categories = ["Full-Stack", "Frontend", "3D / Interactive", "E-Commerce", "Hackathon"];
    const requestedCategory = text(formData, "category");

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
      category: categories.includes(requestedCategory) ? requestedCategory : "Full-Stack",
      thumbnail,
      gallery: JSON.stringify(gallery.length > 0 ? gallery : thumbnail ? [thumbnail] : []),
      liveUrl,
      githubUrl,
      year: text(formData, "year") || String(new Date().getFullYear()),
      deployment: text(formData, "deployment"),
      seoTitle: text(formData, "seoTitle"),
      seoDescription: text(formData, "seoDescription"),
      featured: formData.get("featured") === "on",
      published: formData.get("published") === "on",
      order: orderValue,
    };

    if (id) {
      await db.project.update({ where: { id }, data });
    } else {
      await db.project.create({ data });
    }
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { error: `Project not saved. ${describeActionError(error)}` };
  }

  refresh();
  await logActivity(id ? "Project updated" : "Project added", "project", title);
  await setFlash(
    warnings.length > 0 ? "info" : "success",
    warnings.length > 0
      ? `“${title}” ${id ? "saved" : "added"}. ${warnings.join(" ")}`
      : `“${title}” ${id ? "saved" : "added"} successfully.`,
  );
  redirect("/admin/projects");
}

async function toggleProjectPublishedImpl(formData: FormData) {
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

async function toggleProjectFeaturedImpl(formData: FormData) {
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

async function moveProjectActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;

  const projects = await db.project.findMany({ orderBy: [{ order: "asc" }] });
  const index = projects.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= projects.length) { await setFlash("info", "Already at the edge — order unchanged."); return; }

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

async function reorderGalleryActionImpl(formData: FormData) {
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

async function deleteProjectActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  if (!id) return;
  await db.project.delete({ where: { id } }).catch(() => undefined);
  refresh();
  redirect("/admin/projects");
}

async function duplicateProjectActionImpl(formData: FormData) {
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

async function saveSkillActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const name = text(formData, "name");
  if (!name) { await setFlash("error", "Skill not saved: enter a name."); return; }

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

async function moveSkillActionImpl(formData: FormData) {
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
  if (index < 0 || target < 0 || target >= siblings.length) { await setFlash("info", "Already at the edge — order unchanged."); return; }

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

async function deleteSkillActionImpl(formData: FormData) {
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

async function saveExperienceActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const title = text(formData, "title");
  if (!title) { await setFlash("error", "Experience not saved: enter a title."); return; }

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

async function moveExperienceActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;

  const items = await db.experience.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) { await setFlash("info", "Already at the edge — order unchanged."); return; }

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

async function deleteExperienceActionImpl(formData: FormData) {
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

async function saveLabExperimentActionImpl(formData: FormData) {
  await requireSession();

  const id = text(formData, "id");
  const key = text(formData, "key");
  const title = text(formData, "title");
  if (!title) return;

  if (!isLabKey(key)) {
    { await setFlash("error", "Choose a valid experiment key."); redirect("/admin/lab?error=key"); }
  }

  const requestedCategory = text(formData, "category");
  const category = (LAB_CATEGORIES as readonly string[]).includes(requestedCategory)
    ? requestedCategory
    : "3D Objects";

  const uploadedResult = await writeProjectImage(formData.get("previewFile"));
  const uploaded = uploadedResult.url;
  if (uploadedResult.warning) await setFlash("info", uploadedResult.warning);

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
    if (clash && clash.id !== id) { await setFlash("error", "That experiment key is already used by another experiment."); redirect("/admin/lab?error=duplicate"); }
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

async function toggleLabPublishedActionImpl(formData: FormData) {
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

async function toggleLabEnabledActionImpl(formData: FormData) {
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

async function moveLabExperimentActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;

  const items = await db.labExperiment.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) { await setFlash("info", "Already at the edge — order unchanged."); return; }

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

async function deleteLabExperimentActionImpl(formData: FormData) {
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

async function updateMessageActionImpl(formData: FormData) {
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

async function markAllReadActionImpl() {
  await requireSession();
  await db.message.updateMany({ where: { read: false }, data: { read: true } });
  await db.notification.updateMany({ where: { read: false }, data: { read: true } });
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

/* -------------------------------------------------------------------------- */
/*  NOTIFICATIONS                                                             */
/* -------------------------------------------------------------------------- */

async function clearNotificationsActionImpl() {
  await requireSession();
  await db.notification.deleteMany({});
  revalidatePath("/admin");
}

/* -------------------------------------------------------------------------- */
/*  MEDIA                                                                     */
/* -------------------------------------------------------------------------- */

const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"]);
const MAX_BYTES = 4 * 1024 * 1024;

async function uploadMediaActionImpl(formData: FormData) {
  await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) { await setFlash("error", "Choose an image to upload first."); return; }

  if (!ALLOWED.has(file.type)) {
    { await setFlash("error", "Media upload failed: use a PNG, JPG, WebP, GIF or SVG image."); redirect("/admin/media?error=type"); }
  }
  if (file.size > MAX_BYTES) {
    { await setFlash("error", "Media upload failed: the file must be 4 MB or smaller."); redirect("/admin/media?error=size"); }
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

async function deleteMediaActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const asset = await db.mediaAsset.findUnique({ where: { id } });
  if (!asset) return;

  await db.mediaAsset.delete({ where: { id } }).catch(() => undefined);

  await removeUpload(asset.url);

  revalidatePath("/admin/media");
}

async function renameMediaActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const requested = text(formData, "filename")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/^-+/, "");
  if (!id || !requested) { await setFlash("error", "Enter a new filename first."); return; }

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

async function saveContentActionImpl(formData: FormData) {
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

async function deleteProjectResultActionImpl(formData: FormData): Promise<ActionResult> {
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

async function saveEducationActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const institution = text(formData, "institution");
  if (!institution) { await setFlash("error", "Education not saved: enter the institution."); return; }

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

async function moveEducationActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;
  const items = await db.education.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) { await setFlash("info", "Already at the edge — order unchanged."); return; }
  [items[index], items[target]] = [items[target], items[index]];
  await db.$transaction(items.map((item, position) => db.education.update({ where: { id: item.id }, data: { order: position } })));
  refresh();
  revalidatePath("/about");
  revalidatePath("/");
  revalidatePath("/admin/education");
}

async function deleteEducationResultActionImpl(formData: FormData): Promise<ActionResult> {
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

async function saveServiceActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const title = text(formData, "title");
  if (!title) { await setFlash("error", "Service not saved: enter a title."); return; }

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

async function moveServiceActionImpl(formData: FormData) {
  await requireSession();
  const id = text(formData, "id");
  const direction = text(formData, "direction");
  if (!id) return;
  const items = await db.service.findMany({ orderBy: [{ order: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) { await setFlash("info", "Already at the edge — order unchanged."); return; }
  [items[index], items[target]] = [items[target], items[index]];
  await db.$transaction(items.map((item, position) => db.service.update({ where: { id: item.id }, data: { order: position } })));
  refresh();
  revalidatePath("/services");
  revalidatePath("/");
  revalidatePath("/admin/services");
}

async function deleteServiceResultActionImpl(formData: FormData): Promise<ActionResult> {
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

async function changePasswordActionImpl(formData: FormData) {
  await requireSession();
  const session = await getSession();
  if (!session) return;
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!current || !next || next !== confirm) {
    { await setFlash("error", "Password not changed: the new passwords do not match."); redirect("/admin/security?error=mismatch"); }
  }
  if (next.length < 10) {
    { await setFlash("error", "Password not changed: use at least 10 characters."); redirect("/admin/security?error=short"); }
  }
  const admin = await db.admin.findUnique({ where: { id: session.sub } });
  if (!admin) return;
  const valid = await bcrypt.compare(current, admin.passwordHash);
  if (!valid) { await setFlash("error", "Password not changed: the current password is wrong."); redirect("/admin/security?error=current"); }
  const hash = await bcrypt.hash(next, 12);
  await db.admin.update({ where: { id: admin.id }, data: { passwordHash: hash } });
  await logActivity("Admin password changed", "admin", admin.email);
  redirect("/admin/security?saved=1");
}

async function saveProfileActionImpl(formData: FormData) {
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

async function uploadPortraitActionImpl(formData: FormData) {
  await requireSession();
  const file = formData.get("portrait");
  const focus = text(formData, "portraitFocus") || "center";

  if (!(file instanceof File) || file.size === 0) {
    { await setFlash("error", "Choose a portrait image first."); redirect("/admin/profile?error=missing"); }
  }
  if (!IMAGE_TYPES.has(file.type)) {
    { await setFlash("error", "Portrait must be a PNG, JPG or WebP image."); redirect("/admin/profile?error=type"); }
  }
  if (file.size > 4 * 1024 * 1024) {
    { await setFlash("error", "Portrait must be 4 MB or smaller."); redirect("/admin/profile?error=size"); }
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

async function removePortraitActionImpl() {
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

async function uploadCvActionImpl(formData: FormData) {
  await requireSession();
  const file = formData.get("cv");

  if (!(file instanceof File) || file.size === 0) { await setFlash("error", "Choose a CV PDF first."); redirect("/admin/cv?error=missing"); }
  if (file.type !== "application/pdf") { await setFlash("error", "CV must be a PDF file."); redirect("/admin/cv?error=type"); }
  if (file.size > 4 * 1024 * 1024) { await setFlash("error", "CV PDF must be 4 MB or smaller."); redirect("/admin/cv?error=size"); }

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

async function saveCvContentActionImpl(formData: FormData) {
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

async function activateCvActionImpl(formData: FormData) {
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

async function deleteCvActionImpl(formData: FormData) {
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

async function saveSettingsActionImpl(formData: FormData) {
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

async function restoreContentVersionActionImpl(formData: FormData) {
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

/* -------------------------------------------------------------------------- */
/*  FEEDBACK WRAPPERS — every admin action reports success or the reason     */
/*  it failed, via a toast (flash cookie). Redirects pass through.           */
/* -------------------------------------------------------------------------- */

export async function loginAction(prev: LoginState, formData: FormData): Promise<LoginState> {
  try {
    const result = await loginActionImpl(prev, formData);
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      await setFlash("success", "Welcome back, Muhammad.");
      throw error;
    }
    return { error: describeActionError(error) };
  }
}

export async function logoutAction(...args: Parameters<typeof logoutActionImpl>): Promise<Awaited<ReturnType<typeof logoutActionImpl>>> {
  return logoutActionImpl(...args);
}

export async function saveProjectAction(...args: Parameters<typeof saveProjectActionImpl>): Promise<Awaited<ReturnType<typeof saveProjectActionImpl>>> {
  try {
    const result = (await saveProjectActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Project saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Project saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function toggleProjectPublished(...args: Parameters<typeof toggleProjectPublishedImpl>): Promise<Awaited<ReturnType<typeof toggleProjectPublishedImpl>>> {
  try {
    const result = (await toggleProjectPublishedImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Project visibility updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Project visibility updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function toggleProjectFeatured(...args: Parameters<typeof toggleProjectFeaturedImpl>): Promise<Awaited<ReturnType<typeof toggleProjectFeaturedImpl>>> {
  try {
    const result = (await toggleProjectFeaturedImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Project featured status updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Project featured status updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function moveProjectAction(...args: Parameters<typeof moveProjectActionImpl>): Promise<Awaited<ReturnType<typeof moveProjectActionImpl>>> {
  try {
    const result = (await moveProjectActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Project order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Project order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function reorderGalleryAction(...args: Parameters<typeof reorderGalleryActionImpl>): Promise<Awaited<ReturnType<typeof reorderGalleryActionImpl>>> {
  try {
    const result = (await reorderGalleryActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Gallery order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Gallery order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteProjectAction(...args: Parameters<typeof deleteProjectActionImpl>): Promise<Awaited<ReturnType<typeof deleteProjectActionImpl>>> {
  try {
    const result = (await deleteProjectActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Project deleted.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Project deleted.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function duplicateProjectAction(...args: Parameters<typeof duplicateProjectActionImpl>): Promise<Awaited<ReturnType<typeof duplicateProjectActionImpl>>> {
  try {
    const result = (await duplicateProjectActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Project duplicated as a draft copy.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Project duplicated as a draft copy.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function saveSkillAction(...args: Parameters<typeof saveSkillActionImpl>): Promise<Awaited<ReturnType<typeof saveSkillActionImpl>>> {
  try {
    const result = (await saveSkillActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Skill saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Skill saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function moveSkillAction(...args: Parameters<typeof moveSkillActionImpl>): Promise<Awaited<ReturnType<typeof moveSkillActionImpl>>> {
  try {
    const result = (await moveSkillActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Skill order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Skill order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteSkillAction(...args: Parameters<typeof deleteSkillActionImpl>): Promise<Awaited<ReturnType<typeof deleteSkillActionImpl>>> {
  try {
    const result = (await deleteSkillActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Skill deleted.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Skill deleted.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function saveExperienceAction(...args: Parameters<typeof saveExperienceActionImpl>): Promise<Awaited<ReturnType<typeof saveExperienceActionImpl>>> {
  try {
    const result = (await saveExperienceActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experience saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experience saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function moveExperienceAction(...args: Parameters<typeof moveExperienceActionImpl>): Promise<Awaited<ReturnType<typeof moveExperienceActionImpl>>> {
  try {
    const result = (await moveExperienceActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experience order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experience order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteExperienceAction(...args: Parameters<typeof deleteExperienceActionImpl>): Promise<Awaited<ReturnType<typeof deleteExperienceActionImpl>>> {
  try {
    const result = (await deleteExperienceActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experience deleted.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experience deleted.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function saveLabExperimentAction(...args: Parameters<typeof saveLabExperimentActionImpl>): Promise<Awaited<ReturnType<typeof saveLabExperimentActionImpl>>> {
  try {
    const result = (await saveLabExperimentActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experiment saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experiment saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function toggleLabPublishedAction(...args: Parameters<typeof toggleLabPublishedActionImpl>): Promise<Awaited<ReturnType<typeof toggleLabPublishedActionImpl>>> {
  try {
    const result = (await toggleLabPublishedActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experiment visibility updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experiment visibility updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function toggleLabEnabledAction(...args: Parameters<typeof toggleLabEnabledActionImpl>): Promise<Awaited<ReturnType<typeof toggleLabEnabledActionImpl>>> {
  try {
    const result = (await toggleLabEnabledActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experiment enabled status updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experiment enabled status updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function moveLabExperimentAction(...args: Parameters<typeof moveLabExperimentActionImpl>): Promise<Awaited<ReturnType<typeof moveLabExperimentActionImpl>>> {
  try {
    const result = (await moveLabExperimentActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experiment order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experiment order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteLabExperimentAction(...args: Parameters<typeof deleteLabExperimentActionImpl>): Promise<Awaited<ReturnType<typeof deleteLabExperimentActionImpl>>> {
  try {
    const result = (await deleteLabExperimentActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Experiment deleted.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Experiment deleted.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function updateMessageAction(...args: Parameters<typeof updateMessageActionImpl>): Promise<Awaited<ReturnType<typeof updateMessageActionImpl>>> {
  try {
    const result = (await updateMessageActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Message updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Message updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function markAllReadAction(...args: Parameters<typeof markAllReadActionImpl>): Promise<Awaited<ReturnType<typeof markAllReadActionImpl>>> {
  try {
    const result = (await markAllReadActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "All messages marked as read.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "All messages marked as read.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function clearNotificationsAction(...args: Parameters<typeof clearNotificationsActionImpl>): Promise<Awaited<ReturnType<typeof clearNotificationsActionImpl>>> {
  try {
    const result = (await clearNotificationsActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Notifications cleared.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Notifications cleared.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function uploadMediaAction(...args: Parameters<typeof uploadMediaActionImpl>): Promise<Awaited<ReturnType<typeof uploadMediaActionImpl>>> {
  try {
    const result = (await uploadMediaActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Media uploaded.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Media uploaded.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteMediaAction(...args: Parameters<typeof deleteMediaActionImpl>): Promise<Awaited<ReturnType<typeof deleteMediaActionImpl>>> {
  try {
    const result = (await deleteMediaActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Media deleted.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Media deleted.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function renameMediaAction(...args: Parameters<typeof renameMediaActionImpl>): Promise<Awaited<ReturnType<typeof renameMediaActionImpl>>> {
  try {
    const result = (await renameMediaActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Media renamed.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Media renamed.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function saveContentAction(...args: Parameters<typeof saveContentActionImpl>): Promise<Awaited<ReturnType<typeof saveContentActionImpl>>> {
  try {
    const result = (await saveContentActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Content saved and published.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Content saved and published.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteProjectResultAction(formData: FormData) {
  try {
    return await deleteProjectResultActionImpl(formData);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { ok: false, message: describeActionError(error) };
  }
}

export async function saveEducationAction(...args: Parameters<typeof saveEducationActionImpl>): Promise<Awaited<ReturnType<typeof saveEducationActionImpl>>> {
  try {
    const result = (await saveEducationActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Education saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Education saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function moveEducationAction(...args: Parameters<typeof moveEducationActionImpl>): Promise<Awaited<ReturnType<typeof moveEducationActionImpl>>> {
  try {
    const result = (await moveEducationActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Education order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Education order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteEducationResultAction(formData: FormData) {
  try {
    return await deleteEducationResultActionImpl(formData);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { ok: false, message: describeActionError(error) };
  }
}

export async function saveServiceAction(...args: Parameters<typeof saveServiceActionImpl>): Promise<Awaited<ReturnType<typeof saveServiceActionImpl>>> {
  try {
    const result = (await saveServiceActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Service saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Service saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function moveServiceAction(...args: Parameters<typeof moveServiceActionImpl>): Promise<Awaited<ReturnType<typeof moveServiceActionImpl>>> {
  try {
    const result = (await moveServiceActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Service order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Service order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteServiceResultAction(formData: FormData) {
  try {
    return await deleteServiceResultActionImpl(formData);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { ok: false, message: describeActionError(error) };
  }
}

export async function changePasswordAction(...args: Parameters<typeof changePasswordActionImpl>): Promise<Awaited<ReturnType<typeof changePasswordActionImpl>>> {
  try {
    const result = (await changePasswordActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Password changed.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Password changed.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function saveProfileAction(...args: Parameters<typeof saveProfileActionImpl>): Promise<Awaited<ReturnType<typeof saveProfileActionImpl>>> {
  try {
    const result = (await saveProfileActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Profile saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Profile saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function uploadPortraitAction(...args: Parameters<typeof uploadPortraitActionImpl>): Promise<Awaited<ReturnType<typeof uploadPortraitActionImpl>>> {
  try {
    const result = (await uploadPortraitActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Portrait updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Portrait updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function removePortraitAction(...args: Parameters<typeof removePortraitActionImpl>): Promise<Awaited<ReturnType<typeof removePortraitActionImpl>>> {
  try {
    const result = (await removePortraitActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Portrait removed.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Portrait removed.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function uploadCvAction(...args: Parameters<typeof uploadCvActionImpl>): Promise<Awaited<ReturnType<typeof uploadCvActionImpl>>> {
  try {
    const result = (await uploadCvActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "CV uploaded and set active.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "CV uploaded and set active.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function saveCvContentAction(...args: Parameters<typeof saveCvContentActionImpl>): Promise<Awaited<ReturnType<typeof saveCvContentActionImpl>>> {
  try {
    const result = (await saveCvContentActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "CV content saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "CV content saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function activateCvAction(...args: Parameters<typeof activateCvActionImpl>): Promise<Awaited<ReturnType<typeof activateCvActionImpl>>> {
  try {
    const result = (await activateCvActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "CV set as active.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "CV set as active.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteCvAction(...args: Parameters<typeof deleteCvActionImpl>): Promise<Awaited<ReturnType<typeof deleteCvActionImpl>>> {
  try {
    const result = (await deleteCvActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "CV deleted.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "CV deleted.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function saveSettingsAction(...args: Parameters<typeof saveSettingsActionImpl>): Promise<Awaited<ReturnType<typeof saveSettingsActionImpl>>> {
  try {
    const result = (await saveSettingsActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Settings saved and published.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Settings saved and published.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function restoreContentVersionAction(...args: Parameters<typeof restoreContentVersionActionImpl>): Promise<Awaited<ReturnType<typeof restoreContentVersionActionImpl>>> {
  try {
    const result = (await restoreContentVersionActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Content version restored.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Content version restored.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}
