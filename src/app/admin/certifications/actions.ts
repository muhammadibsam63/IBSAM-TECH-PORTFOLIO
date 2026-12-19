"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { storeUpload, removeUpload } from "@/lib/storage";
import { z } from "zod";
import { setFlash, hasFlash, describeActionError, isRedirectError } from "@/lib/flash";

const certSchema = z.object({
  title: z.string().min(1).max(200),
  issuer: z.string().min(1).max(200),
  platform: z.string().max(200).optional().default(""),
  credentialId: z.string().max(200).optional().default(""),
  issueDate: z.string().optional().default(""),
  expiryDate: z.string().optional().default(""),
  category: z.string().min(1).max(80),
  type: z.string().min(1).max(80),
  description: z.string().max(2000).optional().default(""),
  skills: z.string().optional().default(""),
  verifyUrl: z.string().max(500).optional().default(""),
  featured: z.string().optional(),
  published: z.string().optional(),
  order: z.string().optional().default("0"),
});

function parseSkills(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseDate(raw: string): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

const CERT_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const MAX_CERT_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_CERT_PDF_BYTES = 4 * 1024 * 1024;

function matchesSignature(bytes: Uint8Array, kind: "png" | "jpg" | "webp" | "pdf") {
  if (kind === "pdf") {
    return Buffer.from(bytes).subarray(0, 64).toString("latin1").includes("%PDF-");
  }
  if (kind === "png") {
    const expected = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return expected.every((value, index) => bytes[index] === value);
  }
  if (kind === "jpg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  return (
    Buffer.from(bytes).subarray(0, 4).toString("ascii") === "RIFF" &&
    Buffer.from(bytes).subarray(8, 12).toString("ascii") === "WEBP"
  );
}

/** Validates certificate artwork and PDF by MIME type, size and file signature. */
async function validateCertificateFiles(formData: FormData): Promise<
  | { error: string }
  | { error?: undefined; image: File | null; pdf: File | null; imageExt: string }
> {
  const imageEntry = formData.get("image");
  const pdfEntry = formData.get("pdf");
  const image = imageEntry instanceof File && imageEntry.size > 0 ? imageEntry : null;
  const pdf = pdfEntry instanceof File && pdfEntry.size > 0 ? pdfEntry : null;

  if (image) {
    const imageExt = CERT_IMAGE_TYPES[image.type];
    if (!imageExt) {
      return { error: "Certificate image must be a PNG, JPG or WebP file." };
    }
    if (image.size > MAX_CERT_IMAGE_BYTES) {
      return { error: "Certificate image must be 4 MB or smaller." };
    }
    const bytes = new Uint8Array(await image.slice(0, 16).arrayBuffer());
    if (!matchesSignature(bytes, imageExt as "png" | "jpg" | "webp")) {
      return { error: "Certificate image content does not match its file type." };
    }
  }

  if (pdf) {
    if (pdf.type !== "application/pdf") {
      return { error: "Certificate PDF must be a PDF file." };
    }
    if (pdf.size > MAX_CERT_PDF_BYTES) {
      return { error: "Certificate PDF must be 4 MB or smaller." };
    }
    const bytes = new Uint8Array(await pdf.slice(0, 64).arrayBuffer());
    if (!matchesSignature(bytes, "pdf")) {
      return { error: "Certificate PDF content does not match its file type." };
    }
  }

  return { image, pdf, imageExt: image ? CERT_IMAGE_TYPES[image.type] : "png" };
}

async function createCertificateActionImpl(formData: FormData) {
  await requireSession();
  const parsed = certSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Invalid certificate data." };
  }
  const d = parsed.data;
  const uploads = await validateCertificateFiles(formData);
  if ("error" in uploads) return { error: uploads.error };

  let imageUrl = "";
  let pdfUrl = "";

  if (uploads.image) {
    imageUrl = await storeUpload(uploads.image, `cert-image-${Date.now()}.${uploads.imageExt}`);
  }
  if (uploads.pdf) {
    pdfUrl = await storeUpload(uploads.pdf, `cert-pdf-${Date.now()}.pdf`);
  }

  await db.certificate.create({
    data: {
      title: d.title,
      issuer: d.issuer,
      platform: d.platform,
      credentialId: d.credentialId,
      issueDate: parseDate(d.issueDate),
      expiryDate: parseDate(d.expiryDate),
      category: d.category,
      type: d.type,
      description: d.description,
      skills: JSON.stringify(parseSkills(d.skills)),
      imageUrl,
      pdfUrl,
      verifyUrl: d.verifyUrl,
      featured: d.featured === "on",
      published: d.published === "on",
      order: parseInt(d.order || "0", 10) || 0,
    },
  });

  revalidatePath("/certifications");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/certifications");
  redirect("/admin/certifications");
}

async function updateCertificateActionImpl(formData: FormData) {
  await requireSession();
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Missing id." };

  const existing = await db.certificate.findUnique({ where: { id } });
  if (!existing) return { error: "Not found." };

  const parsed = certSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Invalid data." };
  const d = parsed.data;
  const uploads = await validateCertificateFiles(formData);
  if ("error" in uploads) return { error: uploads.error };

  let imageUrl = existing.imageUrl;
  let pdfUrl = existing.pdfUrl;

  if (uploads.image) {
    await removeUpload(existing.imageUrl);
    imageUrl = await storeUpload(uploads.image, `cert-image-${Date.now()}.${uploads.imageExt}`);
  }
  if (uploads.pdf) {
    await removeUpload(existing.pdfUrl);
    pdfUrl = await storeUpload(uploads.pdf, `cert-pdf-${Date.now()}.pdf`);
  }

  await db.certificate.update({
    where: { id },
    data: {
      title: d.title,
      issuer: d.issuer,
      platform: d.platform,
      credentialId: d.credentialId,
      issueDate: parseDate(d.issueDate),
      expiryDate: parseDate(d.expiryDate),
      category: d.category,
      type: d.type,
      description: d.description,
      skills: JSON.stringify(parseSkills(d.skills)),
      imageUrl,
      pdfUrl,
      verifyUrl: d.verifyUrl,
      featured: d.featured === "on",
      published: d.published === "on",
      order: parseInt(d.order || "0", 10) || 0,
    },
  });

  revalidatePath("/certifications");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/certifications");
  redirect("/admin/certifications");
}

async function deleteCertificateResultActionImpl(formData: FormData): Promise<{ ok: boolean; message: string }> {
  await requireSession();
  const id = String(formData.get("id") || "");
  if (!id) return { ok: false, message: "Missing certificate id." };
  const existing = await db.certificate.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Certificate not found." };
  await removeUpload(existing.imageUrl);
  await removeUpload(existing.pdfUrl);
  await db.certificate.delete({ where: { id } });
  revalidatePath("/certifications");
  revalidatePath("/");
  revalidatePath("/admin/certifications");
  return { ok: true, message: `“${existing.title}” was deleted.` };
}

async function deleteCertificateActionImpl(formData: FormData) {
  await requireSession();
  const id = String(formData.get("id") || "");
  if (!id) return;
  const existing = await db.certificate.findUnique({ where: { id } });
  if (existing) {
    await removeUpload(existing.imageUrl);
    await removeUpload(existing.pdfUrl);
    await db.certificate.delete({ where: { id } });
  }
  revalidatePath("/certifications");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/certifications");
}

async function moveCertificateActionImpl(formData: FormData) {
  await requireSession();
  const id = String(formData.get("id") || "");
  const direction = String(formData.get("direction") || "");
  if (!id) return;

  const items = await db.certificate.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
  const index = items.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) return;

  [items[index], items[target]] = [items[target], items[index]];
  await db.$transaction(
    items.map((item, position) =>
      db.certificate.update({ where: { id: item.id }, data: { order: position } }),
    ),
  );

  revalidatePath("/", "layout");
  revalidatePath("/admin/certifications");
}

async function toggleCertificateFeaturedActionImpl(formData: FormData) {
  await requireSession();
  const id = String(formData.get("id") || "");
  const featured = formData.get("featured") === "true";
  await db.certificate.update({ where: { id }, data: { featured } });
  revalidatePath("/certifications");
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

async function toggleCertificatePublishedActionImpl(formData: FormData) {
  await requireSession();
  const id = String(formData.get("id") || "");
  const published = formData.get("published") === "true";
  await db.certificate.update({ where: { id }, data: { published } });
  revalidatePath("/certifications");
  revalidatePath("/");
  revalidatePath("/admin/certifications");
}

/* -------------------------------------------------------------------------- */
/*  FEEDBACK WRAPPERS — every admin action reports success or the reason     */
/*  it failed, via a toast (flash cookie). Redirects pass through.           */
/* -------------------------------------------------------------------------- */

export async function createCertificateAction(...args: Parameters<typeof createCertificateActionImpl>): Promise<Awaited<ReturnType<typeof createCertificateActionImpl>>> {
  try {
    const result = (await createCertificateActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Certificate added.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Certificate added.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function updateCertificateAction(...args: Parameters<typeof updateCertificateActionImpl>): Promise<Awaited<ReturnType<typeof updateCertificateActionImpl>>> {
  try {
    const result = (await updateCertificateActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Certificate saved.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Certificate saved.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function deleteCertificateResultAction(formData: FormData) {
  try {
    return await deleteCertificateResultActionImpl(formData);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { ok: false, message: describeActionError(error) };
  }
}

export async function deleteCertificateAction(...args: Parameters<typeof deleteCertificateActionImpl>): Promise<Awaited<ReturnType<typeof deleteCertificateActionImpl>>> {
  try {
    const result = (await deleteCertificateActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Certificate deleted.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Certificate deleted.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function moveCertificateAction(...args: Parameters<typeof moveCertificateActionImpl>): Promise<Awaited<ReturnType<typeof moveCertificateActionImpl>>> {
  try {
    const result = (await moveCertificateActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Certificate order updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Certificate order updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function toggleCertificateFeaturedAction(...args: Parameters<typeof toggleCertificateFeaturedActionImpl>): Promise<Awaited<ReturnType<typeof toggleCertificateFeaturedActionImpl>>> {
  try {
    const result = (await toggleCertificateFeaturedActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Certificate featured status updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Certificate featured status updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}

export async function toggleCertificatePublishedAction(...args: Parameters<typeof toggleCertificatePublishedActionImpl>): Promise<Awaited<ReturnType<typeof toggleCertificatePublishedActionImpl>>> {
  try {
    const result = (await toggleCertificatePublishedActionImpl(...args)) as unknown;
    const failed = result && typeof result === "object" && "error" in result && (result as { error?: string }).error;
    if (failed) {
      if (!(await hasFlash())) await setFlash("error", String((result as { error?: string }).error));
    } else if (!(await hasFlash())) {
      await setFlash("success", "Certificate visibility updated.");
    }
    return result as never;
  } catch (error) {
    if (isRedirectError(error)) {
      if (!(await hasFlash())) await setFlash("success", "Certificate visibility updated.");
      throw error;
    }
    await setFlash("error", describeActionError(error));
    return undefined as never;
  }
}
