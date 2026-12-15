/**
 * Targeted content sync for the public showcase.
 *
 * Updates ONLY the six showcase projects and three credential records in the
 * existing MongoDB database. No records are deleted and every other project,
 * certificate, message or setting is left untouched.
 *
 *   npx tsx --env-file=.env prisma/sync-showcase.ts
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const projects = [
  {
    slug: "freelancehub-x",
    thumbnail: "/images/projects/freelancerhub-x.webp",
    technologies: ["Next.js", "React", "Tailwind CSS"],
  },
  {
    slug: "trimora-traders",
    thumbnail: "/images/projects/trimora-traders.webp",
    technologies: ["React", "Vite", "React Router", "Tailwind CSS", "Framer Motion"],
  },
  {
    slug: "aerotrip",
    thumbnail: "/images/projects/aerotrip.webp",
    technologies: ["React", "React Router", "Framer Motion"],
  },
  {
    slug: "skillforge-pro",
    thumbnail: "/images/projects/skillforge-pro.webp",
    technologies: ["React", "Framer Motion"],
  },
  {
    slug: "luxury-stay",
    thumbnail: "/images/projects/luxury-stay.webp",
    technologies: ["React", "React Router", "Framer Motion"],
  },
  {
    slug: "luxora-watches",
    thumbnail: "/images/projects/luxora-watches.webp",
    technologies: ["React", "React Router", "Tailwind CSS", "Framer Motion"],
  },
];

const certificates = [
  {
    match: { credentialId: "NU7DH79SWSOQ" },
    data: {
      title: "Google AI Professional Certificate",
      issuer: "Google",
      platform: "Coursera",
      credentialId: "NU7DH79SWSOQ",
      issueDate: new Date("2026-11-25T00:00:00.000Z"),
      category: "AI & Technology",
      type: "Professional Certificate",
      description: "Completed 8 courses and created 20+ artifacts.",
      skills: JSON.stringify(["AI Fundamentals", "Applied AI"]),
      imageUrl: "/images/certificates/google-ai-professional.webp",
      pdfUrl: "https://ibsam-tech-portfolio.vercel.app/certificates/google-ai-professional.pdf",
      verifyUrl: "https://coursera.org/verify/professional-cert/NU7DH79SWSOQ",
      featured: true,
      published: true,
      order: 0,
    },
  },
  {
    match: { credentialId: "SMIT/2026/HACKATHON/488321" },
    data: {
      title: "Saylani Coding Night",
      issuer: "Saylani IT Training Programme",
      platform: "Saylani Welfare International Trust",
      credentialId: "SMIT/2026/HACKATHON/488321",
      issueDate: null,
      category: "Hackathons",
      type: "Hackathon Participation",
      description: "12-hour hackathon participation.",
      skills: JSON.stringify([]),
      imageUrl: "/images/certificates/saylani-coding-night.webp",
      pdfUrl: "/certificates/saylani-coding-night.pdf",
      verifyUrl: "",
      featured: false,
      published: true,
      order: 1,
    },
  },
  {
    match: { issuer: "Microsoft Student Ambassadors" },
    data: {
      title: "Microsoft Student Ambassadors AZ-104 Preparation",
      issuer: "Microsoft Student Ambassadors",
      platform: "",
      credentialId: "",
      issueDate: new Date("2026-12-06T00:00:00.000Z"),
      category: "Cloud & DevOps",
      type: "Training Recognition",
      description: "AZ-104 preparation training completed. Recognition: 1st Position.",
      skills: JSON.stringify([]),
      // The genuine Microsoft certificate file is missing from the archive.
      // Never show another document (or invented artwork) in its place.
      imageUrl: "",
      pdfUrl: "",
      verifyUrl: "",
      featured: true,
      published: true,
      order: 2,
    },
  },
];

async function main() {
  for (const project of projects) {
    const existing = await db.project.findUnique({ where: { slug: project.slug } });
    if (!existing) {
      console.warn(`Project not found, skipped: ${project.slug}`);
      continue;
    }
    await db.project.update({
      where: { slug: project.slug },
      data: {
        thumbnail: project.thumbnail,
        gallery: JSON.stringify([project.thumbnail]),
        technologies: JSON.stringify(project.technologies),
      },
    });
    console.log(`Updated project: ${project.slug}`);
  }

  for (const certificate of certificates) {
    const existing = await db.certificate.findFirst({
      where: certificate.match,
      orderBy: { order: "asc" },
    });
    if (!existing) {
      console.warn(`Certificate not found, skipped: ${certificate.data.title}`);
      continue;
    }
    await db.certificate.update({
      where: { id: existing.id },
      data: certificate.data,
    });
    console.log(`Updated certificate: ${certificate.data.title}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
