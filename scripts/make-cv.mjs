import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "cv", "Muhammad-Ibsam-CV.pdf");

const BLACK = rgb(0.05, 0.05, 0.05);
const GRAY = rgb(0.38, 0.38, 0.38);
const LIGHT = rgb(0.62, 0.62, 0.62);
const ACCENT = rgb(1, 0.84, 0);
const RULE = rgb(0.87, 0.87, 0.87);

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 48;
const CONTENT_W = PAGE_W - M * 2;

const contact = {
  phone: "0322 8742404",
  email: "muhammadibsam63@gmail.com",
  location: "Karachi, Pakistan",
  github: "github.com/muhammadibsam63",
  instagram: "@muhammad_ibsam_09",
};

const summary =
  "Full-stack web developer building responsive, interactive web applications with React, Next.js, Node.js, Express and modern databases. Eleven live projects shipped across front-end, e-commerce, 3D and full-stack work. Currently a college student, trained in web development at Saylani Mass IT Training (SMIT), and seeking an internship or entry-level full-stack role.";

const projects = [
  ["HCM Lite", "React · Authentication · Netlify", "Role-based human capital management login app"],
  ["SkillForge Pro", "React · Responsive Design · Vercel", "Course platform with catalogue, instructors and FAQ"],
  ["AeroTrip", "React · Responsive Design · Vercel", "Flight booking interface with multi-mode search"],
  ["3D React Game", "React · Three.js · Game Logic", "Browser-playable 3D zombie survival game"],
  ["FOODBRIDGE", "Next.js · MongoDB · OpenRouter AI · Vercel", "AI food donation platform for Karachi"],
  ["APEX VELOCITY", "Next.js · Three.js · TypeScript · PWA", "Open-world 3D racing game in the browser"],
  ["NovaStore", "React · REST APIs · E-Commerce UI", "API-driven storefront with category browsing"],
  ["NEXORA", "React · UI Design · Responsive Design", "Esports platform landing experience"],
  ["MaintainIQ", "React · Authentication · Hackathon", "Asset and work-order concept built at a SMIT hackathon"],
];

const skillLines = [
  ["Frontend", "HTML5 · CSS3 · JavaScript ES6+ · React.js · Next.js · Tailwind CSS · Bootstrap · React Router · Context API · Redux Toolkit · GSAP · Framer Motion"],
  ["Backend", "Node.js · Express.js · REST APIs · JWT · Middleware · CRUD · MVC · Bcrypt.js · Multer"],
  ["Databases", "MongoDB · Mongoose · PostgreSQL · Firebase · Database Design"],
  ["Concepts", "OOP · Promises · Async/Await · State Management · API Integration · Authentication · Authorization · SSR · CSR"],
  ["Tools", "Git · GitHub · VS Code · Postman · Vercel · Netlify · Cloudinary · MongoDB Atlas"],
];

const doc = await PDFDocument.create();
const page = doc.addPage([PAGE_W, PAGE_H]);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const regular = await doc.embedFont(StandardFonts.Helvetica);
const mono = await doc.embedFont(StandardFonts.Courier);

let y = PAGE_H - M;

function wrap(text, font, size, width) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function paragraph(text, { size = 9.3, font = regular, color = GRAY, leading = 13.4, width = CONTENT_W } = {}) {
  const lines = wrap(text, font, size, width);
  for (const line of lines) {
    page.drawText(line, { x: M, y, size, font, color });
    y -= leading;
  }
}

function sectionTitle(label) {
  y -= 12;
  page.drawRectangle({ x: M, y: y + 2, width: 4, height: 9, color: ACCENT });
  page.drawText(label.toUpperCase(), {
    x: M + 11,
    y,
    size: 8.4,
    font: bold,
    color: BLACK,
    characterSpacing: 1.4,
  });
  y -= 8;
  page.drawLine({ start: { x: M, y }, end: { x: PAGE_W - M, y }, thickness: 0.6, color: RULE });
  y -= 14;
}

/* ---------------------------------- header -------------------------------- */

page.drawText("MUHAMMAD IBSAM", {
  x: M,
  y,
  size: 27,
  font: bold,
  color: BLACK,
  characterSpacing: -0.4,
});
y -= 20;

page.drawText("FULL-STACK WEB DEVELOPER", {
  x: M,
  y,
  size: 9,
  font: mono,
  color: BLACK,
  characterSpacing: 1.8,
});
y -= 15;

page.drawText("IBSAM® TECH", {
  x: PAGE_W - M - mono.widthOfTextAtSize("IBSAM® TECH", 8),
  y: y + 20,
  size: 8,
  font: mono,
  color: LIGHT,
  characterSpacing: 1.2,
});

page.drawText(
  `${contact.phone}  ·  ${contact.email}  ·  ${contact.location}`,
  { x: M, y, size: 8.6, font: regular, color: GRAY },
);
y -= 12;
page.drawText(`${contact.github}  ·  Instagram ${contact.instagram}`, {
  x: M,
  y,
  size: 8.6,
  font: regular,
  color: GRAY,
});
y -= 9;

page.drawRectangle({ x: M, y, width: CONTENT_W, height: 2, color: ACCENT });
y -= 16;

/* --------------------------------- summary -------------------------------- */

sectionTitle("Profile");
paragraph(summary, { size: 9.2, leading: 13.2 });

/* -------------------------------- projects -------------------------------- */

sectionTitle("Selected Projects  —  All Live");

for (const [title, stack, note] of projects) {
  page.drawText(title, { x: M, y, size: 9.6, font: bold, color: BLACK });
  page.drawText(stack, {
    x: PAGE_W - M - regular.widthOfTextAtSize(stack, 8),
    y: y + 0.5,
    size: 8,
    font: regular,
    color: LIGHT,
  });
  y -= 10.6;
  page.drawText(note, { x: M, y, size: 8.2, font: regular, color: GRAY });
  y -= 12.4;
}

/* --------------------------------- skills --------------------------------- */

sectionTitle("Technical Skills");

for (const [group, items] of skillLines) {
  page.drawText(group.toUpperCase(), {
    x: M,
    y,
    size: 7.2,
    font: mono,
    color: BLACK,
    characterSpacing: 1,
  });
  y -= 10.4;
  paragraph(items, { size: 8.4, leading: 11.6 });
  y -= 3.4;
}

/* ------------------------------- education -------------------------------- */

sectionTitle("Education & Training");

const education = [
  ["Web Development — Saylani Mass IT Training (SMIT)", "Front-end and back-end fundamentals, project-based training"],
  ["College — current student", "Studying alongside professional project work"],
  ["Matriculation — completed", "Secondary education"],
  ["Hackathons", "Two participations, including the MaintainIQ build (no awards claimed)"],
];

for (const [title, note] of education) {
  page.drawText(title, { x: M, y, size: 9, font: bold, color: BLACK });
  y -= 10.6;
  page.drawText(note, { x: M, y, size: 8.2, font: regular, color: GRAY });
  y -= 13.6;
}

/* --------------------------------- footer --------------------------------- */

const footerY = M - 6;
if (y < footerY + 24) {
  console.warn(`Warning: content runs close to the footer (y=${y.toFixed(1)}).`);
}
page.drawLine({
  start: { x: M, y: footerY + 12 },
  end: { x: PAGE_W - M, y: footerY + 12 },
  thickness: 0.6,
  color: RULE,
});
page.drawText("Portfolio and live case studies: ibsam-tech.vercel.app", {
  x: M,
  y: footerY,
  size: 7.4,
  font: regular,
  color: LIGHT,
});
page.drawText("Karachi, Pakistan", {
  x: PAGE_W - M - regular.widthOfTextAtSize("Karachi, Pakistan", 7.4),
  y: footerY,
  size: 7.4,
  font: regular,
  color: LIGHT,
});

await fs.mkdir(path.dirname(OUT), { recursive: true });
await fs.writeFile(OUT, await doc.save());
console.log(`CV written to ${OUT}`);

/* ------------------------------------------------------------------ */
/*  ATS-friendly edition                                               */
/*  Plain single column, standard fonts, no colour blocks or icons so   */
/*  applicant tracking systems parse the text in reading order.        */
/* ------------------------------------------------------------------ */

const ATS_OUT = path.join(process.cwd(), "public", "cv", "Muhammad-Ibsam-CV-ATS.pdf");

const atsDoc = await PDFDocument.create();
const atsBold = await atsDoc.embedFont(StandardFonts.HelveticaBold);
const atsRegular = await atsDoc.embedFont(StandardFonts.Helvetica);

let atsPage = atsDoc.addPage([PAGE_W, PAGE_H]);
let atsY = PAGE_H - 44;

function newAtsPage() {
  atsPage = atsDoc.addPage([PAGE_W, PAGE_H]);
  atsY = PAGE_H - M;
}

function ensure(space) {
  if (atsY - space < M) newAtsPage();
}

function atsLine(text, { size = 9.4, font = atsRegular, color = BLACK, leading = 13, x = M } = {}) {
  ensure(leading);
  atsPage.drawText(text, { x, y: atsY, size, font, color });
  atsY -= leading;
}

function atsParagraph(text, options = {}) {
  const { size = 9.4, font = atsRegular, color = GRAY, leading = 13.2, width = CONTENT_W } = options;
  for (const line of wrap(text, font, size, width)) {
    ensure(leading);
    atsPage.drawText(line, { x: M, y: atsY, size, font, color });
    atsY -= leading;
  }
}

function atsHeading(label) {
  ensure(30);
  atsY -= 4;
  atsPage.drawText(label.toUpperCase(), {
    x: M,
    y: atsY,
    size: 10.4,
    font: atsBold,
    color: BLACK,
    characterSpacing: 0.6,
  });
  atsY -= 5;
  atsPage.drawLine({
    start: { x: M, y: atsY },
    end: { x: PAGE_W - M, y: atsY },
    thickness: 0.7,
    color: RULE,
  });
  atsY -= 10;
}

atsLine("MUHAMMAD IBSAM", { size: 19, font: atsBold, leading: 23 });
atsLine("Full-Stack Web Developer", { size: 10.4, color: GRAY, leading: 15 });
atsLine(`Karachi, Pakistan | ${contact.phone} | ${contact.email}`, { size: 9, color: GRAY });
atsLine("github.com/muhammadibsam63 | wa.me/923228742404", { size: 9, color: GRAY });
atsLine("Open to internship opportunities", { size: 9, color: GRAY, leading: 16 });

atsHeading("Professional Summary");
atsParagraph(summary);

atsHeading("Technical Skills");
for (const [group, items] of skillLines) {
  ensure(26);
  atsPage.drawText(`${group}:`, { x: M, y: atsY, size: 9.2, font: atsBold, color: BLACK });
  atsY -= 12.4;
  atsParagraph(items, { size: 9, leading: 12.4 });
  atsY -= 2;
}

atsHeading("Selected Projects");
for (const [title, stack, note] of projects) {
  ensure(26);
  atsPage.drawText(title, { x: M, y: atsY, size: 9.4, font: atsBold, color: BLACK });
  atsPage.drawText(stack, { x: M + 150, y: atsY, size: 8.6, font: atsRegular, color: GRAY });
  atsY -= 11.4;
  atsParagraph(note, { size: 8.8, leading: 11.6 });
  atsY -= 1;
}

atsHeading("Education & Training");
for (const [title, note] of education) {
  ensure(24);
  atsPage.drawText(title, { x: M, y: atsY, size: 9.2, font: atsBold, color: BLACK });
  atsY -= 11.2;
  atsParagraph(note, { size: 8.8, leading: 11.4 });
  atsY -= 1;
}

atsHeading("Career Objective");
atsParagraph(
  "Seek an internship or entry-level full-stack role where I can work on production applications, learn from a senior team and keep building in public.",
);
atsY -= 4;
atsLine("Portfolio and case studies: ibsam-tech.vercel.app", { size: 8.2, color: GRAY });

atsDoc.setTitle("Muhammad Ibsam — CV (ATS)");
atsDoc.setAuthor("Muhammad Ibsam");
atsDoc.setSubject("Full-Stack Web Developer CV");
atsDoc.setKeywords(["full-stack", "React", "Next.js", "Node.js", "Karachi"]);

await fs.writeFile(ATS_OUT, await atsDoc.save());
console.log(`ATS CV written to ${ATS_OUT} (${atsDoc.getPageCount()} page(s))`);
