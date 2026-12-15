import { db } from "./db";

export type CertificateRecord = {
  id: string;
  title: string;
  issuer: string;
  platform: string;
  credentialId: string;
  issueDate: Date | null;
  expiryDate: Date | null;
  category: string;
  type: string;
  description: string;
  skills: string[];
  imageUrl: string;
  pdfUrl: string;
  verifyUrl: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
};

function fromRow(row: {
  id: string;
  title: string;
  issuer: string;
  platform: string;
  credentialId: string;
  issueDate: Date | null;
  expiryDate: Date | null;
  category: string;
  type: string;
  description: string;
  skills: string;
  imageUrl: string;
  pdfUrl: string;
  verifyUrl: string;
  featured: boolean;
  published: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}): CertificateRecord {
  let skills: string[] = [];
  try {
    const parsed = JSON.parse(row.skills);
    if (Array.isArray(parsed)) skills = parsed.map(String);
  } catch {
    skills = [];
  }
  return { ...row, skills };
}

export const CERT_CATEGORIES = [
  "All",
  "Professional Certificates",
  "AI & Technology",
  "Cloud & DevOps",
  "Web Development",
  "Hackathons",
  "Training & Education",
  "Other Achievements",
] as const;

const fallbackCertificates: CertificateRecord[] = [
  {
    id: "cert-google-ai",
    title: "Google AI Professional Certificate",
    issuer: "Google",
    platform: "Coursera",
    credentialId: "NU7DH79SWSOQ",
    issueDate: new Date("2026-11-25"),
    expiryDate: null,
    category: "AI & Technology",
    type: "Professional Certificate",
    description: "Completed 8 courses and created 20+ artifacts.",
    skills: ["AI Fundamentals", "Applied AI"],
    imageUrl: "/images/certificates/google-ai-professional.webp",
    pdfUrl: "https://ibsam-tech-portfolio.vercel.app/certificates/google-ai-professional.pdf",
    verifyUrl: "https://coursera.org/verify/professional-cert/NU7DH79SWSOQ",
    featured: true,
    published: true,
    order: 0,
    createdAt: new Date("2026-11-25"),
    updatedAt: new Date("2026-11-25"),
  },
  {
    id: "cert-saylani-hackathon",
    title: "Saylani Coding Night",
    issuer: "Saylani IT Training Programme",
    platform: "Saylani Welfare International Trust",
    credentialId: "SMIT/2026/HACKATHON/488321",
    issueDate: null,
    expiryDate: null,
    category: "Hackathons",
    type: "Hackathon Participation",
    description: "12-hour hackathon participation.",
    skills: [],
    imageUrl: "/images/certificates/saylani-coding-night.webp",
    pdfUrl: "/certificates/saylani-coding-night.pdf",
    verifyUrl: "",
    featured: false,
    published: true,
    order: 1,
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  },
  {
    id: "cert-microsoft-az104",
    title: "Microsoft Student Ambassadors AZ-104 Preparation",
    issuer: "Microsoft Student Ambassadors",
    platform: "",
    credentialId: "",
    issueDate: new Date("2026-12-06"),
    expiryDate: null,
    category: "Cloud & DevOps",
    type: "Training Recognition",
    description: "AZ-104 preparation training completed. Recognition: 1st Position.",
    skills: [],
    imageUrl: "",
    pdfUrl: "",
    verifyUrl: "",
    featured: true,
    published: true,
    order: 2,
    createdAt: new Date("2026-12-05"),
    updatedAt: new Date("2026-12-05"),
  },
];

export async function getCertificates(options?: {
  includeDrafts?: boolean;
  featuredOnly?: boolean;
}): Promise<CertificateRecord[]> {
  try {
    const rows = await db.certificate.findMany({
      where: {
        ...(options?.includeDrafts ? {} : { published: true }),
        ...(options?.featuredOnly ? { featured: true } : {}),
      },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });
    if (rows.length > 0) return rows.map(fromRow);
  } catch {
    // Database unavailable — use verified seed content.
  }
  let list = fallbackCertificates;
  if (!options?.includeDrafts) list = list.filter((c) => c.published);
  if (options?.featuredOnly) list = list.filter((c) => c.featured);
  return [...list];
}

export async function getCertificate(id: string): Promise<CertificateRecord | null> {
  try {
    const row = await db.certificate.findUnique({ where: { id } });
    if (row) return fromRow(row);
  } catch {
    // fall through
  }
  return fallbackCertificates.find((c) => c.id === id) ?? null;
}

export async function getCertificateStats() {
  try {
    const [total, published, featured, hackathons] = await Promise.all([
      db.certificate.count(),
      db.certificate.count({ where: { published: true } }),
      db.certificate.count({ where: { featured: true, published: true } }),
      db.certificate.count({ where: { category: "Hackathons", published: true } }),
    ]);
    return { total, published, featured, hackathons };
  } catch {
    const published = fallbackCertificates.filter((c) => c.published);
    return {
      total: fallbackCertificates.length,
      published: published.length,
      featured: published.filter((c) => c.featured).length,
      hackathons: published.filter((c) => c.category === "Hackathons").length,
    };
  }
}
