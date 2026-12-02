import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ShieldCheck,
  Calendar,
  ArrowRight,
  Check,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { SafeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Plans & Pricing — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Explore affordable EcoFuel cooking gas cylinder pricing. Residential and commercial plans with full feature comparison.",
      },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const plans = [
    {
      name: "Residential Light",
      size: "5 KG CYLINDER",
      price: "599",
      deposit: "999",
      desc: "Perfect for single individuals, students or small families.",
      features: [
        "Easy handling & storage",
        "Ideal for 2-3 members",
        "Free safety checking",
        "Delivery within 24 hours",
      ],
      popular: false,
      cta: "Book 5kg Plan",
    },
    {
      name: "Residential Standard",
      size: "14.2 KG CYLINDER",
      price: "1,499",
      deposit: "1,999",
      desc: "Perfect size for standard family home cooking needs.",
      features: [
        "30+ days average cooking duration",
        "Standard compatible valve",
        "Free annual safety checks",
        "Priority doorstep delivery",
        "Flexible exchange options",
      ],
      popular: true,
      cta: "Book 14.2kg Plan",
    },
    {
      name: "Commercial & Bulk",
      size: "19 KG & 47 KG SIZES",
      price: "1,899+",
      deposit: "Custom",
      desc: "For restaurants, kitchens, factories and corporate offices.",
      features: [
        "Special commercial bulk discounts",
        "High-pressure supply output",
        "Dedicated corporate manager",
        "24/7 priority emergency support",
        "Flexible credit terms available",
      ],
      popular: false,
      cta: "Enquire for Corporate",
    },
  ];

  const features = [
    { name: "Refill Price", standard: "₹1,499", light: "₹599", commercial: "₹1,899 (19kg)" },
    {
      name: "Refunding Deposit",
      standard: "₹1,999",
      light: "₹999",
      commercial: "Refundable Agreement",
    },
    {
      name: "Valve Compatibility",
      standard: "Fully Compatible",
      light: "Fully Compatible",
      commercial: "Industrial High Flow",
    },
    {
      name: "Doorstep Delivery",
      standard: "Priority (24h)",
      light: "Standard (24-48h)",
      commercial: "Express (<12h)",
    },
    { name: "Free Annual Testing", standard: "Yes", light: "Yes", commercial: "Quarterly Audits" },
    { name: "Bulk Discounts", standard: "No", light: "No", commercial: "Yes (Volume-Based)" },
  ];

  const faqs = [
    {
      q: "Is the initial cylinder deposit refundable?",
      a: "Yes. The cylinder deposit is 100% refundable upon returning the cylinder in good condition, minus a minimal administrative inspection fee. There are no locking periods.",
    },
    {
      q: "Do I need special burners or pipes for EcoFuel?",
      a: "No. EcoFuel cylinders use standard safety threads and regulators identical to domestic LPG systems in India. You do not need to purchase new stoves, burners, or pipes.",
    },
    {
      q: "How are refills requested and how long do they take?",
      a: "You can book a refill online or via WhatsApp. Standard doorstep delivery takes less than 24 hours. Commercial subscribers can also schedule automatic recurring deliveries.",
    },
    {
      q: "How is EcoFuel pricing regulated?",
      a: "As EcoFuel is produced from recycled plastic waste materials, we maintain highly stable pricing, insulating our domestic consumers from international oil and gas price shocks.",
    },
  ];

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/prices.png"
            alt="EcoFuel pricing and plans"
            className="w-full h-full object-cover object-center"
          />
          {/* Smooth white-to-transparent overlay */}
          <div className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-white via-white/80 to-transparent pointer-events-none" />
        </div>

        <div className="w-full px-4 md:px-8 lg:px-12 mx-auto max-w-[1680px] relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[47%_53%] gap-0 items-stretch min-h-[520px] lg:min-h-[580px]">
            {/* Left Content Area */}
            <div className="flex flex-col justify-center py-10 lg:py-14 pr-0 lg:pr-8 xl:pr-14">
              {/* Eyebrow Label */}
              <div className="flex items-center gap-2 text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider mb-3">
                <span className="text-[#198A32]">💎</span>
                <span>TRANSPARENT & AFFORDABLE RATES</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">PLANS &</span>
                <span className="text-[#0B4F2E] block">PRICING</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                No hidden surcharges. Refundable cylinder deposits and competitive refill rates on safe, clean-burning EcoFuel for your household and business.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <CheckCircle2 className="w-8 h-8 text-[#198A32]" />, title: "No Hidden Costs", desc: "Transparent Billing" },
                  { icon: <ShieldCheck className="w-8 h-8 text-[#198A32]" />, title: "Refundable", desc: "Cylinder Deposit" },
                  { icon: <Calendar className="w-8 h-8 text-[#198A32]" />, title: "Stable Price", desc: "No Oil Shock Spikes" },
                  { icon: <ArrowRight className="w-8 h-8 text-[#198A32]" />, title: "Fast Delivery", desc: "Doorstep Dispatch" },
                ].map((feat, idx) => {
                  let borderClasses = "";
                  if (idx === 0) borderClasses = "border-r border-b lg:border-b-0 border-[#D7E1D8] pb-4 lg:pb-0";
                  else if (idx === 1) borderClasses = "border-b lg:border-b-0 lg:border-r border-[#D7E1D8] pb-4 lg:pb-0";
                  else if (idx === 2) borderClasses = "border-r border-[#D7E1D8] pt-4 lg:pt-0";
                  else borderClasses = "border-none pt-4 lg:pt-0";

                  return (
                    <div key={idx} className={`flex flex-col items-center text-center px-2 py-2 ${borderClasses} w-full`}>
                      <div className="h-10 flex items-center justify-center mb-2 text-[#198A32]">{feat.icon}</div>
                      <h3 className="font-condensed font-bold text-xs tracking-wide text-[#07552F] uppercase leading-tight">{feat.title}</h3>
                      <p className="text-[11px] text-[#202020]/75 leading-relaxed mt-1 whitespace-pre-line max-w-[120px]">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* CTA Button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full">
                <Link
                  to="/ecofuel-cylinders"
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>VIEW ALL PLANS</span>
                </Link>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/home-banner.webp"
                alt="EcoFuel pricing"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards Grid */}
      <div className="container-page mt-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="eyebrow">CHOOSE A PLAN</span>
          <h2 className="section-title mt-2">ECOFUEL CYLINDER PRICING</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`rounded-[20px] border flex flex-col justify-between p-7 relative transition-all duration-300 hover:shadow-xl ${
                p.popular
                  ? "border-[#0B6B37] bg-white ring-4 ring-[#0B6B37]/5 shadow-lg"
                  : "border-border bg-[color:var(--cream)]/40 hover:bg-white"
              }`}
            >
              {p.popular && (
                <div className="absolute top-0 right-8 -translate-y-1/2 bg-[#0B6B37] text-white text-[9px] font-display font-extrabold tracking-widest uppercase py-1 px-3 rounded-full">
                  Most Popular
                </div>
              )}

              <div>
                <h3 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase">
                  {p.name}
                </h3>
                <div className="text-[10px] font-semibold text-muted-foreground mt-1">{p.size}</div>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{p.desc}</p>

                <div className="mt-6 border-y border-border/60 py-4 flex items-baseline gap-1">
                  <span className="font-display font-extrabold text-4xl text-[color:var(--primary-dark)]">
                    ₹{p.price}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase">
                    / Refill
                  </span>
                  <span className="text-xs text-muted-foreground/60 ml-auto">
                    (Deposit: ₹{p.deposit})
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5 items-start text-xs text-[#222222]/90">
                      <Check
                        className="h-4 w-4 text-[color:var(--primary)] shrink-0"
                        strokeWidth={2.5}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <div className="mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="eyebrow">COMPARE</span>
            <h2 className="section-title mt-2">FEATURE COMPARISON</h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border shadow-sm">
            <table className="w-full text-left border-collapse bg-white">
              <thead>
                <tr className="bg-[color:var(--sage)]/35 text-[11px] font-display font-bold uppercase tracking-wider text-[#084E2A] border-b border-border">
                  <th className="py-4 px-6">Features</th>
                  <th className="py-4 px-6">Residential Light (5kg)</th>
                  <th className="py-4 px-6">Residential Standard (14.2kg)</th>
                  <th className="py-4 px-6">Commercial & Bulk (19kg+)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                {features.map((f) => (
                  <tr key={f.name} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 font-display font-bold text-[#084E2A]">{f.name}</td>
                    <td className="py-4 px-6 text-muted-foreground">{f.light}</td>
                    <td className="py-4 px-6 text-muted-foreground font-medium">{f.standard}</td>
                    <td className="py-4 px-6 text-muted-foreground">{f.commercial}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ SECTION */}
        <div className="mt-20 max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="eyebrow">ANSWERS</span>
            <h2 className="section-title mt-2">PRICING FAQS</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="border border-border bg-white rounded-xl overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full py-4 px-6 flex items-center justify-between text-left font-display font-bold text-xs md:text-sm uppercase tracking-wide text-[#084E2A] hover:bg-slate-50 transition-colors"
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-xs md:text-sm text-muted-foreground leading-relaxed font-sans border-t border-border/40">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <section className="mt-20 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
            style={{ backgroundImage: `url(/images/hero/home-banner.webp)` }}
          />
          <div className="z-10 text-left">
            <h3 className="font-display font-extrabold text-white text-lg md:text-2xl uppercase tracking-wide">
              Ready to Shift to Clean Cooking Fuel?
            </h3>
            <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
              Fill your details and order your EcoFuel cylinder refill today. Delivered straight to
              your doorstep.
            </p>
          </div>
          <div className="z-10 shrink-0">
            <Link
              to="/ecofuel-cylinders"
              className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
            >
              <CheckCircle2 className="h-4.5 w-4.5" /> Book Your cylinder Refill
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
