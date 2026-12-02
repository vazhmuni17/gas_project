import { createFileRoute } from "@tanstack/react-router";
import { PlasticWasteHero } from "@/components/site/PlasticWasteHero";
import { AcceptedWasteCard } from "@/components/site/AcceptedWasteCard";
import { WasteCollectionTimeline } from "@/components/site/WasteCollectionTimeline";
import { WhyChooseUs } from "@/components/site/WhyChooseUs";
import { PickupCTA } from "@/components/site/PickupCTA";

export const Route = createFileRoute("/plastic-waste-collection")({
  head: () => ({
    meta: [
      { title: "Plastic Waste Collection — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Schedule a doorstep plastic waste pickup. We collect from homes, shops and industries and recycle it into clean cooking energy.",
      },
      { property: "og:title", content: "Plastic Waste Collection Services" },
      {
        property: "og:description",
        content: "Book a free plastic waste pickup with Aazhyorin Cleantech.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: WastePage,
});

function WastePage() {
  return (
    <div className="bg-white min-h-screen pb-12">
      {/* Hero Banner */}
      <PlasticWasteHero />

      {/* Main Page Sections */}
      <div className="container-page">
        {/* Section 1: Accepted Waste Card */}
        <section className="w-full mt-16">
          <div id="accept" className="scroll-mt-24 w-full">
            <AcceptedWasteCard />
          </div>
        </section>

        {/* Section 2: Waste Collection Process Timeline */}
        <WasteCollectionTimeline />

        {/* Section 3: Why Choose Us + Impact Stats */}
        <WhyChooseUs />

        {/* Section 4: Call-to-Action Banner */}
        <PickupCTA />
      </div>
    </div>
  );
}
