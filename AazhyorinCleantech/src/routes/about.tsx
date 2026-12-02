import { createFileRoute } from "@tanstack/react-router";
import { AboutHero } from "@/components/site/about/AboutHero";
import { AboutStory } from "@/components/site/about/AboutStory";
import { MissionVisionValues } from "@/components/site/about/MissionVisionValues";
import { ImpactStatistics } from "@/components/site/about/ImpactStatistics";
import { LeadershipTeam } from "@/components/site/about/LeadershipTeam";
import { CertificationSection } from "@/components/site/about/CertificationSection";
import { AboutCTA } from "@/components/site/about/AboutCTA";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Learn about Aazhyorin Cleantech's mission to turn plastic waste into clean cooking energy and build a sustainable future.",
      },
      { property: "og:title", content: "About Aazhyorin Cleantech" },
      {
        property: "og:description",
        content: "Our story, mission and vision for a cleaner tomorrow.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="bg-white min-h-screen pb-16">
      {/* 1. Hero Banner */}
      <AboutHero />

      {/* Main container limited to 1400px as per Design System */}
      <div className="container-page max-w-[1400px]">
        {/* 2. Our Story Section */}
        <AboutStory />

        {/* 3. Mission, Vision & Values */}
        <MissionVisionValues />

        {/* 4. Impact Statistics Banner */}
        <ImpactStatistics />

        {/* 5. Leadership Team */}
        <LeadershipTeam />

        {/* 6. Certifications & Accreditations */}
        <CertificationSection />

        {/* 7. Bottom CTA Banner */}
        <AboutCTA />
      </div>
    </div>
  );
}
