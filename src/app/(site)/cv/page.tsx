import type { Metadata } from "next";
import Link from "next/link";
import CvActions from "@/components/site/CvActions";
import Portrait from "@/components/site/Portrait";
import { getCvContent } from "@/lib/cv";
import { getCertificates } from "@/lib/certificates";
import { getProjects } from "@/lib/queries";
import { getActiveCv, getProfile, portraitFor, whatsappUrl } from "@/lib/profile";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CV — Muhammad Ibsam, Full-Stack Web Developer",
  description:
    "Professional CV of Muhammad Ibsam, full-stack web developer in Karachi. Education, technical skills, eleven live projects, certifications and internship availability.",
  alternates: { canonical: "/cv" },
};

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-[9px] tracking-[0.2em] text-accent">{index}</span>
      <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#b5b5b5]">
        {children}
      </h2>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}

export default async function CvPage() {
  const [profile, cv, projects, certificates, activeCv] = await Promise.all([
    getProfile(),
    getCvContent(),
    getProjects(),
    getCertificates(),
    getActiveCv(),
  ]);

  const selectedProjects = (() => {
    const chosen = projects.filter((project) => cv.projectSlugs.includes(project.slug));
    return chosen.length > 0 ? chosen : projects;
  })();

  const selectedCerts =
    cv.certificateIds.length > 0
      ? certificates.filter((cert) => cv.certificateIds.includes(cert.id))
      : certificates;

  const hackathons = certificates.filter((cert) => cert.category === "Hackathons");

  const contacts = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}`, icon: "fa-solid fa-envelope" },
    { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}`, icon: "fa-solid fa-phone" },
    { label: "WhatsApp", value: "Message on WhatsApp", href: whatsappUrl(profile), icon: "fa-brands fa-whatsapp" },
    { label: "GitHub", value: "github.com/muhammadibsam63", href: profile.github, icon: "fa-brands fa-github" },
    { label: "LinkedIn", value: "LinkedIn profile", href: profile.linkedin, icon: "fa-brands fa-linkedin-in" },
    { label: "Instagram", value: "@muhammad_ibsam_09", href: profile.instagram, icon: "fa-brands fa-instagram" },
    { label: "Location", value: profile.location, href: "", icon: "fa-solid fa-location-dot" },
  ].filter((item) => item.href || item.label === "Location");

  return (
    <div className="cv-document pb-24 pt-[112px] md:pt-[132px]">
      {/* ------------------------------- masthead ------------------------------ */}
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-25" />
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(113,57,184,0.16),transparent_65%)]"
        />
        <div className="shell relative grid gap-10 py-12 md:py-16 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div>
            <p className="eyebrow">Curriculum Vitae / 2026</p>

            <h1 className="mt-7 font-display text-[clamp(2.6rem,7vw,5.4rem)] font-bold uppercase leading-[0.86] tracking-[-0.05em] text-ink">
              MUHAMMAD
              <br />
              IBSAM<span className="text-accent">.</span>
            </h1>

            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.26em] text-accent">
              {profile.title}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#B6A8CF]">
              <span className="inline-flex items-center gap-2">
                <i className="fa-solid fa-location-dot text-[11px] text-muted" aria-hidden />
                {profile.location}
              </span>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                {profile.availability ? cv.availability : "Currently not available"}
              </span>
              <span className="inline-flex items-center gap-2">
                <i className="fa-solid fa-file-pdf text-[11px] text-muted" aria-hidden />
                {activeCv ? "Latest published CV" : "Bundled CV PDF"}
              </span>
            </div>
          </div>

          <div className="flex justify-start lg:justify-end">
            <Portrait
              variant="about"
              className="w-full max-w-[260px]"
              src={portraitFor(profile)}
              focus={profile.portraitFocus}
            />
          </div>
        </div>

        <div className="shell relative flex flex-col gap-5 border-t border-line py-6 md:flex-row md:items-center md:justify-between">
          <CvActions pdfHref="/cv/download" email={profile.email} />
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted print:hidden">
            {profile.brand} — Built with precision. Designed to stand out.
          </p>
        </div>
      </section>

      {/* -------------------------------- body -------------------------------- */}
      <div className="shell mt-12 grid gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        {/* Sidebar */}
        <aside className="flex flex-col gap-11">
          <section>
            <SectionLabel index="01">Contact</SectionLabel>
            <ul className="mt-5 flex flex-col gap-3">
              {contacts.map((item) => {
                const content = (
                  <>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-line text-[11px] text-muted">
                      <i className={item.icon} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[8px] uppercase tracking-[0.18em] text-[#6f6f6f]">
                        {item.label}
                      </span>
                      <span className="block break-all text-[13px] text-[#d8d8d8]">{item.value}</span>
                    </span>
                  </>
                );
                return (
                  <li key={item.label}>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.href.startsWith("http") ? "_blank" : undefined}
                        rel={item.href.startsWith("http") ? "noreferrer noopener" : undefined}
                        className="flex items-center gap-3 transition-colors hover:text-accent"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="flex items-center gap-3">{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <SectionLabel index="02">Technical Skills</SectionLabel>
            <div className="mt-5 flex flex-col gap-5">
              {cv.skills.map((group) => (
                <div key={group.label} className="border-l border-line pl-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
                    {group.label}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#c2c2c2]">{group.items}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionLabel index="03">Education & Training</SectionLabel>
            <ul className="mt-5 flex flex-col gap-5">
              {cv.education.map((entry) => (
                <li key={entry.title} className="border-l border-line pl-4">
                  <p className="text-[13px] leading-snug text-ink">{entry.title}</p>
                  {entry.detail ? (
                    <p className="mt-1 text-[12px] leading-relaxed text-muted">{entry.detail}</p>
                  ) : null}
                  {entry.period ? (
                    <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.18em] text-[#7f7f7f]">
                      {entry.period}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          <section className="border border-accent/30 bg-accent/[0.04] p-5">
            <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
              <i className="fa-solid fa-briefcase text-[10px]" aria-hidden />
              Internship availability
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#d0d0d0]">{cv.internship}</p>
            <Link
              href="#contact"
              className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink hover:text-accent"
            >
              Start a conversation
              <i className="fa-solid fa-arrow-right text-[9px]" aria-hidden />
            </Link>
          </section>
        </aside>

        {/* Main column */}
        <div className="flex flex-col gap-12">
          <section>
            <SectionLabel index="04">Professional Summary</SectionLabel>
            <p className="mt-5 text-[15px] leading-relaxed text-[#d0d0d0]">{cv.summary}</p>
          </section>

          <section>
            <SectionLabel index="05">Career Objective</SectionLabel>
            <p className="mt-5 text-[15px] leading-relaxed text-[#d0d0d0]">{cv.objective}</p>
          </section>

          <section>
            <SectionLabel index="06">Selected Projects</SectionLabel>
            <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-[#6f6f6f]">
              {selectedProjects.length} live builds — every link verified
            </p>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {selectedProjects.map((project, index) => (
                <li key={project.slug}>
                  <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                    <div className="min-w-0">
                      <p className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[9px] tracking-[0.18em] text-accent">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <Link
                          href={`/projects/${project.slug}`}
                          className="font-display text-[15px] text-ink hover:text-accent"
                        >
                          {project.title}
                        </Link>
                      </p>
                      <p className="mt-1 pl-[26px] text-[12.5px] leading-relaxed text-muted">
                        {project.subtitle || project.description}
                      </p>
                      <p className="mt-1.5 pl-[26px] font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#7f7f7f]">
                        {project.technologies.join(" · ")}
                      </p>
                    </div>
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="shrink-0 pl-[26px] font-mono text-[9px] uppercase tracking-[0.16em] text-muted hover:text-accent sm:pl-0"
                      >
                        Live site
                        <i className="fa-solid fa-arrow-up-right ml-1.5 text-[8px]" aria-hidden />
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionLabel index="07">Certifications</SectionLabel>
            {selectedCerts.length === 0 ? (
              <p className="mt-5 text-sm text-muted">
                No certificates are published yet. Uploaded certificates appear here.
              </p>
            ) : (
              <ul className="mt-5 flex flex-col gap-4">
                {selectedCerts.map((cert) => (
                  <li key={cert.id} className="border border-line bg-[#100722] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[14px] text-ink">{cert.title}</p>
                        <p className="mt-0.5 text-[12.5px] text-muted">{cert.issuer}</p>
                      </div>
                      {cert.issueDate ? (
                        <p className="shrink-0 font-mono text-[8px] uppercase tracking-[0.14em] text-[#7f7f7f]">
                          {cert.issueDate.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                          })}
                        </p>
                      ) : null}
                    </div>
                    {cert.verifyUrl ? (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-accent"
                      >
                        Verify credential
                        <i className="fa-solid fa-arrow-up-right text-[8px]" aria-hidden />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <SectionLabel index="08">Hackathon Participation</SectionLabel>
            {hackathons.length > 0 ? (
              <ul className="mt-5 flex flex-col gap-4">
                {hackathons.map((cert) => (
                  <li key={cert.id} className="border-l border-line pl-4">
                    <p className="text-[13.5px] text-ink">{cert.title}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                      {cert.description || cert.issuer}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-[15px] leading-relaxed text-[#d0d0d0]">
                Took part in two hackathons, including the MaintainIQ build at SMIT. No awards or
                placements are claimed.
              </p>
            )}
          </section>

          <section className="border-t border-line pt-8 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm leading-relaxed text-muted">
                Need the document itself? The PDF is generated from this verified information.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a href="/cv/download" download className="btn btn-accent h-[42px] px-4 text-[11px]">
                  <i className="fa-solid fa-download text-[11px]" aria-hidden /> Download PDF
                </a>
                <a
                  href="/cv/Muhammad-Ibsam-CV-ATS.pdf"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-ghost h-[42px] px-4 text-[11px]"
                >
                  <i className="fa-solid fa-file-pdf text-[11px]" aria-hidden /> ATS-friendly PDF
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
