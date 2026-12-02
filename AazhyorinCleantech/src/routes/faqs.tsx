import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  Search,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  MessageSquare,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import { websiteApi } from "@/lib/api";
import { SafeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/faqs")({
  head: () => ({
    meta: [
      { title: "FAQs & Help Center — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Search Aazhyorin Cleantech FAQs. Clear answers on EcoFuel cylinders safety, plastic waste pickup guidelines and pricing.",
      },
    ],
  }),
  component: FaqsPage,
});

interface FaqItem {
  q: string;
  a: string;
  category: string;
}

function FaqsPage() {
  const [search, setSearch] = useState("");
  const [activeFaq, setActiveFaq] = useState<string | null>(null);
  const [faqs, setFaqs] = useState<FaqItem[]>([
    // EcoFuel Cylinders
    {
      category: "EcoFuel Cylinders",
      q: "What is Aazhyorin EcoFuel?",
      a: "Aazhyorin EcoFuel is a high-grade, clean-burning alternative cooking gas. It is synthesized by processing sorted, non-hazardous plastic waste through our advanced, environmentally compliant thermochemical conversion process. It burns with a clean blue flame and offers heat efficiency equivalent to traditional LPG.",
    },
    {
      category: "EcoFuel Cylinders",
      q: "Is EcoFuel safe for residential home cooking?",
      a: "Absolutely. Safety is our highest priority. All our cylinders are manufactured to standard specifications, pressure-tested, and fitted with certified self-closing safety relief valves. EcoFuel undergoes rigorous quality audits before cylinder filling, ensuring it is 100% safe and compliant for residential use.",
    },
    {
      category: "EcoFuel Cylinders",
      q: "Which cylinder sizes can I order?",
      a: "For domestic households, we offer a compact 5 kg cylinder and a standard 14.2 kg cylinder. For commercial establishments like hotels, catering kitchens, and factories, we provide 19 kg and high-capacity 47 kg cylinders.",
    },
    // Plastic Collection
    {
      category: "Plastic Waste Collection",
      q: "What kinds of plastic waste do you collect?",
      a: "We collect clean, dry household and commercial plastics. This includes PET bottles, food containers, carry bags, stretch films, packaging wraps, bubble wrap, plastic cups, shampoo bottles, and clean jars. We do NOT accept PVC pipes, medical waste, clinical wraps, or plastic items heavily soiled with oil or chemical residue.",
    },
    {
      category: "Plastic Waste Collection",
      q: "Is there a pickup fee or charges?",
      a: "No, our residential doorstep collection is completely free. We collect dry plastic waste to fuel our recycling circle. For large industrial waste clearing, we provide customized commercial service agreements.",
    },
    {
      category: "Plastic Waste Collection",
      q: "How should I prepare plastic waste for collection?",
      a: "Please empty any leftover liquids or food waste from containers and bottles, rinse them quickly if needed, and let them dry. Rinsed and dried plastics avoid mold and odors, making sorting and processing much safer and more efficient for our crew.",
    },
    // Rewards & Referrals
    {
      category: "Rewards & Referrals",
      q: "How does the referral program work?",
      a: "It's simple! Copy your unique referral code from your profile page and share it with friends. When they book their first EcoFuel cylinder or request a pickup, they receive an immediate discount, and you earn credit points that discount your next refill booking.",
    },
    {
      category: "Rewards & Referrals",
      q: "Can I redeem my reward points for cash?",
      a: "No, reward points are promotional credits. They have no direct cash value and can only be applied as discounts when purchasing EcoFuel cylinder refills or booking commercial pickup services.",
    },
  ]);

  useEffect(() => {
    websiteApi.getPublicFaqs()
      .then((data) => {
        if (Array.isArray(data)) {
          setFaqs(
            data.map((item: any) => ({
              q: item.question || item.q || 'FAQ question',
              a: item.answer || item.a || '',
              category: item.category || 'General',
            })),
          );
        }
      })
      .catch(() => {
        // Keep the default FAQ list if public API data is unavailable.
      });
  }, []);

  const faqCategories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(faqs.map((item) => item.category || "General")),
    );
    const orderedBaseCategories = [
      "EcoFuel Cylinders",
      "Plastic Waste Collection",
      "Rewards & Referrals",
    ];
    const orderedCategories = uniqueCategories.sort((a, b) => {
      const indexA = orderedBaseCategories.indexOf(a);
      const indexB = orderedBaseCategories.indexOf(b);
      if (indexA !== -1 || indexB !== -1) {
        return (indexA === -1 ? Infinity : indexA) - (indexB === -1 ? Infinity : indexB);
      }
      return a.localeCompare(b);
    });
    return ["All", ...orderedCategories];
  }, [faqs]);

  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredFaqs = useMemo(() => {
    return faqs.filter((item) => {
      const matchesSearch =
        item.q.toLowerCase().includes(search.toLowerCase()) ||
        item.a.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [faqs, search, selectedCategory]);

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 pl-10 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none";

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/reviews-hero.png"
            alt="FAQ Help Center and Support"
            className="w-full h-full object-cover object-right"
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
                <span className="text-[#198A32]">❓</span>
                <span>HELP & SUPPORT • KNOWLEDGE BASE</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">FREQUENTLY ASKED</span>
                <span className="text-[#0B4F2E] block">QUESTIONS</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                Find detailed explanations on how we collect waste, ensure cylinder safety, deliver fuel, and calculate green reward points.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <HelpCircle className="w-8 h-8 text-[#198A32]" />, title: "Instant Answers", desc: "Common Queries" },
                  { icon: <ShieldAlert className="w-8 h-8 text-[#198A32]" />, title: "Safety Info", desc: "BIS Standards" },
                  { icon: <MessageSquare className="w-8 h-8 text-[#198A32]" />, title: "Live Support", desc: "WhatsApp & Mail" },
                  { icon: <Phone className="w-8 h-8 text-[#198A32]" />, title: "Helpline", desc: "1800-AZH-FUEL" },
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
                <a
                  href="#faq-list"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('faq-list')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <HelpCircle className="w-4 h-4 flex-shrink-0" />
                  <span>EXPLORE FAQS</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/reviews-hero.png"
                alt="FAQ Help Center"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      <div id="faq-list" className="container-page mt-14 scroll-mt-24">
        {/* Search Console */}
        <div className="bg-[#EEF8EE]/60 border border-[#D8E2DA] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between mb-10 max-w-4xl mx-auto">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or keywords..."
              className={inputClasses}
            />
          </div>
          <div className="relative w-full md:w-56">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 text-xs text-[#222222] outline-none focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none"
            >
              {faqCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* FAQs Accordions */}
        <div className="max-w-3xl mx-auto">
          {filteredFaqs.length > 0 ? (
            <div className="space-y-6">
              {/* Grouping filtered FAQs */}
              {faqCategories.slice(1).map((categoryName) => {
                const categoryFaqs = filteredFaqs.filter((f) => f.category === categoryName);
                if (categoryFaqs.length === 0) return null;

                return (
                  <div key={categoryName} className="space-y-3">
                    <h3 className="text-xs font-display font-extrabold text-[color:var(--primary)] uppercase tracking-widest pl-2 mb-2">
                      {categoryName}
                    </h3>
                    <div className="space-y-3">
                      {categoryFaqs.map((faq) => {
                        const faqId = `${faq.category}-${faq.q}`;
                        const isOpen = activeFaq === faqId;
                        return (
                          <div
                            key={faq.q}
                            className="border border-border bg-white rounded-xl overflow-hidden shadow-sm transition"
                          >
                            <button
                              onClick={() => setActiveFaq(isOpen ? null : faqId)}
                              className="w-full py-4 px-6 flex items-center justify-between text-left font-display font-bold text-xs md:text-sm uppercase tracking-wide text-[#084E2A] hover:bg-slate-50 transition"
                            >
                              <span>{faq.q}</span>
                              {isOpen ? (
                                <ChevronUp className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                              ) : (
                                <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                              )}
                            </button>
                            {isOpen && (
                              <div className="px-6 pb-5 pt-1 text-xs md:text-sm text-muted-foreground leading-relaxed font-sans border-t border-border/40">
                                {faq.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center max-w-md mx-auto">
              <HelpCircle className="h-10 w-10 text-muted-foreground/40 mx-auto" />
              <h3 className="font-display font-bold text-sm text-[color:var(--primary-dark)] mt-3">
                NO RESULTS FOUND
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                We couldn't find any FAQs matching your query. Try searching for broader terms like
                "safe" or "PET".
              </p>
            </div>
          )}
        </div>

        {/* Support Options Grid */}
        <div className="mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="eyebrow">SUPPORT</span>
            <h2 className="section-title mt-2">STILL HAVE QUESTIONS?</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="rounded-xl border border-border p-6 text-center bg-white shadow-sm hover:shadow-md transition">
              <div className="mx-auto h-12 w-12 rounded-full bg-[color:var(--sage)]/50 grid place-items-center mb-4 text-[color:var(--primary-dark)]">
                <Phone className="h-5 w-5" />
              </div>
              <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase">
                Call Support
              </h4>
              <p className="text-xs text-muted-foreground mt-2">
                Talk directly with our support team.
              </p>
              <a
                href="tel:+919876543210"
                className="text-xs font-bold text-[color:var(--primary)] block mt-3 hover:underline"
              >
                +91 98765 43210
              </a>
            </div>

            <div className="rounded-xl border border-border p-6 text-center bg-white shadow-sm hover:shadow-md transition">
              <div className="mx-auto h-12 w-12 rounded-full bg-[color:var(--sage)]/50 grid place-items-center mb-4 text-[color:var(--primary-dark)]">
                <Mail className="h-5 w-5" />
              </div>
              <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase">
                Email Support
              </h4>
              <p className="text-xs text-muted-foreground mt-2">Send us your detailed queries.</p>
              <a
                href="mailto:info@aazhyorin.com"
                className="text-xs font-bold text-[color:var(--primary)] block mt-3 hover:underline"
              >
                info@aazhyorin.com
              </a>
            </div>

            <div className="rounded-xl border border-border p-6 text-center bg-white shadow-sm hover:shadow-md transition">
              <div className="mx-auto h-12 w-12 rounded-full bg-[color:var(--sage)]/50 grid place-items-center mb-4 text-[color:var(--primary-dark)]">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase">
                WhatsApp Chat
              </h4>
              <p className="text-xs text-muted-foreground mt-2">
                Fast, conversational chat assistance.
              </p>
              <a
                href="https://wa.me/919876543210"
                className="text-xs font-bold text-[color:var(--primary)] block mt-3 hover:underline"
              >
                Start Chat
              </a>
            </div>
          </div>
        </div>

        {/* FAQ Page CTA Banner */}
        <section className="mt-20 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
            style={{ backgroundImage: `url(/images/hero/home-banner.webp)` }}
          />
          <div className="z-10 text-left">
            <h3 className="font-display font-extrabold text-white text-lg md:text-2xl uppercase tracking-wide">
              Have an issue or business enquiry?
            </h3>
            <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
              Use our contact form to submit a support ticket or request commercial partnership
              deals. We answer within 24 hours.
            </p>
          </div>
          <div className="z-10 shrink-0">
            <Link
              to="/contact"
              className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
            >
              <span>Submit Support Ticket</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
