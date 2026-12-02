import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Leaf,
  Recycle,
  ShieldCheck,
  IndianRupee,
  Lock,
  Truck,
  CheckCircle2,
  Flame,
  Users,
  Globe,
  Award,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

import { SafeImage as HomeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aazhyorin Cleantech — Turn Plastic Waste Into Clean Cooking Energy" },
      {
        name: "description",
        content:
          "We collect plastic waste, convert it into eco-friendly fuel, and deliver safe, affordable cooking energy to your home and business.",
      },
      {
        property: "og:title",
        content: "Aazhyorin Cleantech — Clean Cooking Energy From Plastic Waste",
      },
      {
        property: "og:description",
        content: "Turn plastic waste into clean cooking energy with Aazhyorin EcoFuel.",
      },
    ],
  }),
  component: HomePage,
});

const heroFeatures = [
  { icon: Leaf, title: "Eco Friendly", sub: "Clean fuel for a better planet" },
  { icon: Recycle, title: "Sustainable", sub: "Converts waste into valuable energy" },
  { icon: ShieldCheck, title: "Safe & Reliable", sub: "Tested, certified & consumer safe" },
  { icon: IndianRupee, title: "Cost Effective", sub: "Affordable energy for every home" },
];

const workflow = [
  {
    n: "1",
    title: "Plastic Collection",
    desc: "We collect plastic waste from various sources.",
    img: "/images/hero/process-sorting.png",
  },
  {
    n: "2",
    title: "Sorting & Processing",
    desc: "Waste is sorted, cleaned and processed.",
    img: "/images/waste/process-collection.png",
  },
  {
    n: "3",
    title: "Fuel Production",
    desc: "Advanced technology converts plastic into high-quality fuel.",
    img: "/images/waste/process-production.png",
  },
  {
    n: "4",
    title: "Cylinder Filling",
    desc: "Fuel is filtered, tested and filled in safe cylinders.",
    img: "/images/waste/process-filling.png",
  },
  {
    n: "5",
    title: "Delivery To You",
    desc: "We deliver clean energy to your doorstep.",
    img: "/images/waste/process-delivery.png",
  },
];

const stats = [
  { icon: Recycle, value: "25,000+", label: "Kg of Plastic Collected" },
  { icon: Flame, value: "12,000+", label: "Cylinders Delivered" },
  { icon: Users, value: "5,000+", label: "Happy Customers" },
  { icon: Leaf, value: "40%", label: "Lower Carbon Emissions" },
  { icon: Globe, value: "1", label: "Greener Planet" },
];

function HomePage() {
  return (
    <>
      {/* HERO BANNER SECTION - FULL-BLEED SEAMLESS ARCHITECTURE */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image (Absolute layout to go full-bleed to screen edge) */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[65%] h-full">
          <HomeImage
            src="/images/hero/hero1.png"
            alt="Aazhyorin EcoFuel cylinder banner"
            className="w-full h-full object-cover object-left"
          />
          {/* Soft radial overlay to smoothly transition the left edge of the image into the page background */}
          <div className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-white via-white/80 to-transparent pointer-events-none" />
        </div>

        <div className="container-page py-12 lg:py-20 relative z-10">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-[1.05] text-4xl md:text-5xl lg:text-6xl uppercase">
                TURN PLASTIC WASTE
                <br />
                <span className="text-[color:var(--primary)]">INTO CLEAN COOKING</span>
                <br />
                ENERGY
              </h1>
              <p className="text-muted-foreground max-w-lg text-base leading-relaxed">
                We collect plastic waste, convert it into eco-friendly fuel and deliver safe,
                affordable cooking energy to your home and business.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/ecofuel-cylinders" className="btn-primary btn-primary-hover">
                  <Lock className="h-4 w-4" /> Book EcoFuel Cylinder
                </Link>
                <Link to="/book-pickup" className="btn-outline btn-outline-hover">
                  <Truck className="h-4 w-4" /> Request Waste Pickup
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 md:gap-y-0 md:gap-x-2 pt-4">
                {heroFeatures.map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={f.title}
                      className={`text-center px-2 flex flex-col items-center justify-start
                        ${i % 2 === 0 ? "border-r border-border/40" : ""}
                        ${i < 2 ? "border-b border-border/40 pb-6 md:pb-0 md:border-b-0" : "pt-6 md:pt-0"}
                        md:border-r md:border-border/40 md:last:border-r-0 md:px-4`}
                    >
                      <div className="h-12 flex items-center justify-center text-[color:var(--primary)]">
                        {f.title === "Cost Effective" ? (
                          <div className="h-10 w-10 rounded-full border-2 border-[color:var(--primary)] grid place-items-center text-[color:var(--primary)]">
                            <Icon className="h-5 w-5" strokeWidth={2.5} />
                          </div>
                        ) : f.title === "Eco Friendly" ? (
                          <Icon
                            className="h-10 w-10"
                            fill="currentColor"
                            fillOpacity={0.15}
                            strokeWidth={2.2}
                          />
                        ) : f.title === "Safe & Reliable" ? (
                          <Icon
                            className="h-10 w-10"
                            fill="currentColor"
                            fillOpacity={0.15}
                            strokeWidth={2.2}
                          />
                        ) : (
                          <Icon className="h-10 w-10" strokeWidth={2.2} />
                        )}
                      </div>
                      <div className="mt-3 font-display font-extrabold text-[11px] tracking-wider uppercase text-[color:var(--primary-dark)]">
                        {f.title}
                      </div>
                      <div className="text-[11px] text-muted-foreground leading-relaxed mt-1.5 max-w-[140px] mx-auto">
                        {f.sub}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Hero Image */}
            <div className="lg:hidden flex justify-center items-center">
              <HomeImage
                src="/images/hero/hero1.png"
                alt="Aazhyorin EcoFuel cylinder"
                className="w-full h-auto object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </div>
      </section>

      {/* TWO PILLARS */}
      <section className="container-page mt-20 relative">
        {/* Overlap Leaf Circle Badge */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:grid h-14 w-14 rounded-full bg-white shadow-lg border-2 border-[color:var(--primary)] place-items-center text-[color:var(--primary)] z-10">
          <Leaf className="h-6 w-6" fill="currentColor" fillOpacity={0.2} />
        </div>

        <div className="grid md:grid-cols-2 gap-6 relative">
          {/* Card 1: We Collect Plastic Waste */}
          <div className="rounded-2xl overflow-hidden bg-[color:var(--sage)] border border-border grid md:grid-cols-2 items-stretch min-h-[360px]">
            {/* Left Column: Image */}
            <div className="h-48 md:h-auto relative">
              <HomeImage
                src="/images/hero/PlasticWaste.png"
                alt="Waste collection team"
                className="absolute inset-0 h-full w-full object-cover object-right"
              />
            </div>
            {/* Right Column: Text & Button */}
            <div className="p-8 flex flex-col justify-between">
              <div>
                <h3 className="section-title text-2xl font-extrabold text-[color:var(--primary-dark)]">
                  We Collect Plastic Waste
                </h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  From homes, shops, communities and industries — we prevent it from polluting our
                  environment.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-[color:var(--primary-dark)]">
                  {[
                    "Doorstep Pickup",
                    "Community Collection Drives",
                    "Corporate Waste Management",
                    "Recycling for a Better Tomorrow",
                  ].map((t) => (
                    <li key={t} className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6">
                <Link
                  to="/plastic-waste-collection"
                  className="inline-flex items-center justify-center bg-[color:var(--primary-dark)] text-white hover:bg-[color:var(--primary)] px-6 py-2.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-colors w-full sm:w-auto shadow-sm"
                >
                  Schedule a Pickup
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: We Deliver Clean Energy */}
          <div className="rounded-2xl overflow-hidden bg-[color:var(--cream)] border border-border grid md:grid-cols-2 items-stretch min-h-[360px]">
            {/* Left Column: Text & Button */}
            <div className="p-8 flex flex-col justify-between order-2 md:order-1">
              <div>
                <h3 className="section-title text-2xl font-extrabold text-[color:var(--primary-dark)]">
                  We Deliver Clean Energy
                </h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  EcoFuel is a high-quality, safe and efficient clean cooking fuel for every need.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-[color:var(--primary-dark)]">
                  {[
                    "Domestic Cylinders",
                    "Commercial Cylinders",
                    "Consistent Quality",
                    "Safe & Reliable Supply",
                  ].map((t) => (
                    <li key={t} className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6">
                <Link
                  to="/ecofuel-cylinders"
                  className="inline-flex items-center justify-center bg-[color:var(--accent)] hover:brightness-[1.03] text-[color:var(--accent-foreground)] px-6 py-2.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-all shadow-sm w-full sm:w-auto"
                >
                  Book Your Cylinder
                </Link>
              </div>
            </div>
            {/* Right Column: Image */}
            <div className="h-48 md:h-auto relative border-b md:border-b-0 md:border-l border-border order-1 md:order-2 flex items-center justify-center p-4 sm:p-6 bg-amber-50/30">
              <HomeImage
                src="/images/hero/Energy.png"
                alt="EcoFuel cylinders"
                className="max-h-56 sm:max-h-64 w-auto object-contain drop-shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-page mt-24">
        <div className="text-center">
          <div className="eyebrow">— Our Process —</div>
          <h2 className="section-title mt-2">HOW AAZHYORIN WORKS</h2>
        </div>
        <div className="relative mt-10 grid grid-cols-2 md:grid-cols-5 gap-6">
          {/* Connector dashed line behind the step icons on desktop */}
          <div className="absolute top-[76px] left-[10%] right-[10%] h-0.5 border-t-2 border-dashed border-border/80 hidden md:block z-0" />

          {workflow.map((w, i) => (
            <div
              key={w.n}
              className="relative rounded-xl bg-white border border-border p-5 text-center flex flex-col items-center z-10 hover:shadow-md transition-shadow"
            >
              {/* Number Badge with green circle */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-[color:var(--primary)] text-white grid place-items-center text-xs font-bold ring-4 ring-white shadow">
                {w.n}
              </div>
              <div className="mt-3 h-24 w-full rounded-lg bg-[color:var(--sage)]/50 flex items-center justify-center p-2 overflow-hidden">
                <HomeImage
                  src={w.img}
                  alt={w.title}
                  className="h-full w-full object-contain rounded"
                />
              </div>
              <div className="font-display font-extrabold text-xs mt-4 uppercase text-[color:var(--primary-dark)] tracking-wider">
                {w.title}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">{w.desc}</p>

              {/* Horizontal arrows on desktop */}
              {i < 4 && (
                <div className="absolute top-16 left-[calc(100%_-_10px)] -translate-y-1/2 hidden md:block text-[color:var(--primary)] font-bold text-lg z-20">
                  →
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CYLINDERS */}
      <section className="container-page mt-20">
        <div className="text-center">
          <div className="eyebrow">— Products —</div>
          <h2 className="section-title mt-2">OUR ECOFUEL CYLINDERS</h2>
        </div>
        <div className="mt-10 max-w-7xl 2xl:max-w-[1536px] mx-auto grid md:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-8 xl:gap-10 items-stretch">
          {/* DOMESTIC CYLINDER */}
          <div className="rounded-2xl bg-[color:var(--sage)] border border-border p-6 sm:p-8 lg:p-10 flex gap-6 sm:gap-8 lg:gap-10 items-center shadow-sm hover:shadow-md transition-shadow">
            <HomeImage
              src="/images/hero/refil.png"
              alt="Domestic cylinder"
              className="h-40 w-32 sm:h-52 sm:w-40 md:h-56 md:w-44 object-contain rounded-lg shrink-0 mix-blend-multiply drop-shadow-sm"
            />
            <div className="flex-1">
              <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-xl sm:text-2xl lg:text-3xl">
                DOMESTIC CYLINDER
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">For Your Everyday Cooking Needs</p>
              <ul className="mt-4 space-y-2 text-xs sm:text-sm">
                {[
                  "5kg & 14.2kg Options",
                  "Clean & Efficient Burning",
                  "Safe & Durable",
                  "Affordable & Reliable",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                    <span className="font-medium text-slate-700">{t}</span>
                  </li>
                ))}
              </ul>
              <Link to="/ecofuel-cylinders" className="btn-primary btn-primary-hover mt-5 text-xs sm:text-sm py-2.5 px-7 rounded-lg inline-block font-bold shadow-sm">
                View Details
              </Link>
            </div>
          </div>

          {/* CENTER BADGE */}
          <div className="hidden md:grid place-items-center">
            <div className="h-28 w-28 lg:h-32 lg:w-32 rounded-full bg-white shadow-lg border-2 border-[color:var(--sage)] grid place-items-center text-center p-3 transition-transform hover:scale-105">
              <div>
                <Leaf className="h-6 w-6 lg:h-7 lg:w-7 mx-auto text-[color:var(--primary)]" />
                <div className="text-[10px] sm:text-[11px] lg:text-xs font-display font-bold text-[color:var(--primary-dark)] mt-1 leading-tight tracking-wide">
                  CLEAN FUEL
                  <br />
                  BETTER LIFE
                </div>
              </div>
            </div>
          </div>

          {/* COMMERCIAL CYLINDER */}
          <div className="rounded-2xl bg-[color:var(--cream)] border border-border p-6 sm:p-8 lg:p-10 flex gap-6 sm:gap-8 lg:gap-10 items-center shadow-sm hover:shadow-md transition-shadow">
            <HomeImage
              src="/images/hero/refil.png"
              alt="Commercial cylinder"
              className="h-40 w-32 sm:h-52 sm:w-40 md:h-56 md:w-44 object-contain rounded-lg shrink-0 mix-blend-multiply drop-shadow-sm"
            />
            <div className="flex-1">
              <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-xl sm:text-2xl lg:text-3xl">
                COMMERCIAL CYLINDER
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                For Restaurants, Hotels & Businesses
              </p>
              <ul className="mt-4 space-y-2 text-xs sm:text-sm">
                {[
                  "19kg & 47kg Options",
                  "High Energy Efficiency",
                  "Cost Effective",
                  "Bulk Supply Available",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                    <span className="font-medium text-slate-700">{t}</span>
                  </li>
                ))}
              </ul>
              <Link to="/ecofuel-cylinders" className="btn-primary btn-primary-hover mt-5 text-xs sm:text-sm py-2.5 px-7 rounded-lg inline-block font-bold shadow-sm">
                View Details
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section className="container-page mt-24">
        <div className="rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10">
          <div className="grid md:grid-cols-5 gap-8 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <s.icon className="h-8 w-8 mx-auto text-[color:var(--accent)]" />
                <div className="font-display font-extrabold text-3xl mt-2">{s.value}</div>
                <div className="text-xs text-white/70 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DUAL CTA */}
      <section className="container-page mt-16 max-w-7xl 2xl:max-w-[1536px] mx-auto grid md:grid-cols-2 gap-6 lg:gap-8">
        <div className="rounded-2xl bg-[color:var(--sage)] border border-border p-6 sm:p-7 flex items-center gap-5 shadow-sm hover:shadow-md transition-shadow">
          <HomeImage
            src="/images/hero/w.png"
            alt="Waste"
            className="hidden sm:block h-28 w-36 rounded-lg object-contain mix-blend-multiply shrink-0"
          />
          <div className="flex-1">
            <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-base sm:text-lg">
              HAVE PLASTIC WASTE?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Let us collect it from you!</p>
            <Link
              to="/plastic-waste-collection"
              className="inline-block mt-3 bg-[color:var(--primary-dark)] text-white text-xs font-bold uppercase tracking-wider px-4 py-2 rounded hover:bg-[color:var(--primary)] shadow-sm"
            >
              Schedule a Pickup
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-[color:var(--cream)] border border-border p-6 sm:p-7 flex items-center justify-between gap-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex-1">
            <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-base sm:text-lg">
              NEED A CYLINDER?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Book your EcoFuel cylinder today!</p>
            <Link to="/ecofuel-cylinders" className="btn-primary btn-primary-hover mt-3 text-xs py-2 px-4 inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" /> Book EcoFuel Cylinder
            </Link>
          </div>
          <HomeImage
            src="/images/hero/home.png"
            alt="Cylinder"
            className="hidden sm:block h-28 w-32 rounded-lg object-contain mix-blend-multiply shrink-0"
          />
        </div>
      </section>

      {/* CERTIFICATIONS */}
      <section className="container-page mt-16">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 text-center">
          {[
            { label: "BIS Certified", img: "/images/certifications/bis.svg" },
            { label: "ISO 9001:2015", img: "/images/certifications/iso9001.svg" },
            { label: "ISO 14001:2015", img: "/images/certifications/iso14001.svg" },
            { label: "OHSAS 45001:2018", img: "/images/certifications/ohsas45001.svg" },
            { label: "Fire Safety Approved", img: "/images/certifications/fire-safety.svg" },
            { label: "Quality Tested", img: "/images/certifications/quality-tested.svg" },
            { label: "Environment Friendly", img: "/images/certifications/eco-friendly.svg" },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-border bg-white p-3.5 flex flex-col items-center justify-center hover:shadow-md transition-all">
              <HomeImage
                src={c.img}
                alt={c.label}
                className="h-10 w-10 object-contain mx-auto"
              />
              <div className="text-[11px] font-display font-bold text-[color:var(--primary-dark)] mt-2">
                {c.label}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
