import type { Metadata } from "next";
import Hero from "@/components/site/Hero";
import AboutEducation from "@/components/site/AboutEducation";
import ServicesSection from "@/components/site/ServicesSection";
import ProjectExhibition from "@/components/site/ProjectExhibition";
import ToolkitSection from "@/components/site/ToolkitSection";
import PhilosophySection from "@/components/site/PhilosophySection";
import CredentialArchive from "@/components/site/CredentialArchive";
import ContactSection from "@/components/site/ContactSection";
import {
  getContent,
  getJourney,
  getProjects,
  getServices,
  homeContentDefaults,
} from "@/lib/queries";
import { getCertificates } from "@/lib/certificates";
import { getProfile, portraitFor } from "@/lib/profile";
import { SHOWCASE_PROJECT_SLUGS } from "@/lib/projects";
import { skillGroups } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Full-Stack Web Developer in Karachi",
  description:
    "Portfolio of Muhammad Ibsam — full-stack web developer building React, Next.js and Node.js applications, with live projects and documented work.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [projects, journey, content, profile, certificates, services] = await Promise.all([
    getProjects(),
    getJourney(),
    getContent("home", homeContentDefaults),
    getProfile(),
    getCertificates(),
    getServices(),
  ]);

  const stats = [
    { value: profile.statProjects, label: "Live projects" },
    { value: profile.statHackathons, label: "Hackathons" },
    { value: profile.statTraining, label: "Training" },
  ];

  /* Fixed showcase order: FreelanceHub X, Trimora Traders, AeroTrip,
     SkillForge Pro, Luxury Stay Hostel, Luxora Watches. */
  const showcaseProjects = SHOWCASE_PROJECT_SLUGS.map((slug) =>
    projects.find((project) => project.slug === slug),
  ).filter((project): project is (typeof projects)[number] => Boolean(project));

  const exhibitionProjects = showcaseProjects.length > 0 ? showcaseProjects : projects.slice(0, 6);

  const heroStats = [
    ...stats,
    { value: String(certificates.length).padStart(2, "0"), label: "Credentials" },
  ];

  return (
    <>
      <div id="home">
        <Hero
          availability={profile.availability ? profile.availabilityText : "Currently not available"}
          role={content.role}
          intro={content.intro}
          portrait={portraitFor(profile)}
          portraitFocus={profile.portraitFocus}
          location={profile.location}
          metrics={heroStats}
          socials={{
            github: profile.github,
            linkedin: profile.linkedin,
            instagram: profile.instagram,
            email: profile.email,
            whatsapp: profile.whatsapp,
          }}
          lines={profile.heroHeading
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)}
        />
      </div>

      <AboutEducation
        journey={journey}
        certificates={certificates}
        location={profile.location}
        availabilityText={profile.availability ? profile.availabilityText : "Currently not available"}
        stats={stats}
        cvPath="/cv/download"
        portrait={portraitFor(profile)}
        portraitFocus={profile.portraitFocus}
      />

      <ServicesSection services={services} />

      <ProjectExhibition projects={exhibitionProjects} />

      <ToolkitSection groups={skillGroups} />

      <PhilosophySection />

      <CredentialArchive certificates={certificates} />

      <ContactSection
        email={profile.email}
        phone={profile.phone}
        github={profile.github}
        linkedin={profile.linkedin}
        instagram={profile.instagram}
        location={profile.location}
        availabilityText={profile.availability ? profile.availabilityText : "Currently not available"}
      />
    </>
  );
}
