import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const records = [
  {
    title: "Google AI Professional Certificate",
    issuer: "Google",
    platform: "Coursera",
    credentialId: "NU7DH79SWSOQ",
    issueDate: new Date("2026-11-25"),
    category: "AI & Technology",
    type: "Professional Certificate",
    description: "Completed 8 courses and created 20+ artifacts.",
    skills: ["AI Fundamentals", "Applied AI"],
    verifyUrl: "https://coursera.org/verify/professional-cert/NU7DH79SWSOQ",
    imageUrl: "/images/certificates/google-ai-professional.webp",
    pdfUrl: "https://ibsam-tech-portfolio.vercel.app/certificates/google-ai-professional.pdf",
    featured: true,
    published: true,
    order: 0,
  },
  {
    title: "Saylani Coding Night",
    issuer: "Saylani IT Training Programme",
    platform: "Saylani Welfare International Trust",
    credentialId: "SMIT/2026/HACKATHON/488321",
    issueDate: null,
    category: "Hackathons",
    type: "Hackathon Participation",
    description: "12-hour hackathon participation.",
    skills: [],
    verifyUrl: "",
    imageUrl: "/images/certificates/saylani-coding-night.webp",
    pdfUrl: "/certificates/saylani-coding-night.pdf",
    featured: false,
    published: true,
    order: 1,
  },
  {
    title: "Microsoft Student Ambassadors AZ-104 Preparation",
    issuer: "Microsoft Student Ambassadors",
    platform: "",
    credentialId: "",
    issueDate: new Date("2026-12-06"),
    category: "Cloud & DevOps",
    type: "Training Recognition",
    description: "AZ-104 preparation training completed. Recognition: 1st Position.",
    skills: [],
    verifyUrl: "",
    imageUrl: "",
    pdfUrl: "",
    featured: true,
    published: true,
    order: 2,
  },
];

async function main() {
  for (const record of records) {
    const existing = await db.certificate.findFirst({
      where: { title: record.title },
    });
    const data = {
      ...record,
      skills: JSON.stringify(record.skills),
    };
    if (existing) {
      await db.certificate.update({ where: { id: existing.id }, data });
    } else {
      await db.certificate.create({ data });
    }
  }
  console.log(`Seeded ${records.length} certificates.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
