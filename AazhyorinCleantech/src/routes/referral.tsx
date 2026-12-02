import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Share2,
  Copy,
  Check,
  Users,
  Gift,
  BadgeAlert,
  Send,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Star,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/referral")({
  head: () => ({
    meta: [
      { title: "Referral Program — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Refer friends, earn EcoFuel cooking gas refill credits. Share your unique code and get discounts on cylinder bookings.",
      },
    ],
  }),
  component: ReferralPage,
});

function ReferralPage() {
  const [copied, setCopied] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const referralCode = "AAZHY82F9";

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    toast.success("Referral code copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    {
      n: "1",
      title: "Share Your Code",
      desc: "Share your unique referral code with neighbors, friends, or local commercial kitchens.",
    },
    {
      n: "2",
      title: "Friend Gets Discount",
      desc: "They receive an immediate flat ₹150 discount on their first cylinder booking or pickup.",
    },
    {
      n: "3",
      title: "You Earn Credits",
      desc: "Once their delivery is completed, you get ₹150 credit points added directly to your account.",
    },
  ];

  const tiers = [
    {
      name: "Bronze Eco",
      refers: "1 - 5 Referrals",
      rate: "₹150",
      benefit: "Basic referral credits, digital green certificate.",
    },
    {
      name: "Silver Earth",
      refers: "6 - 15 Referrals",
      rate: "₹180",
      benefit: "Higher credit rate, free safety inspection regulator, priority flag.",
    },
    {
      name: "Gold Forest",
      refers: "16+ Referrals",
      rate: "₹220",
      benefit: "Max credit rate, free 5kg cylinder refill, dedicated support VIP desk.",
    },
  ];

  const faqs = [
    {
      q: "Is there a limit to how many referrals I can make?",
      a: "No, there is absolutely no limit! You can invite as many neighbors, friends, restaurants, or community societies as you like. The more you refer, the more clean cooking credits you earn.",
    },
    {
      q: "Can I refer commercial businesses or restaurants?",
      a: "Yes! Commercial and restaurant referrals are highly encouraged. Because commercial users book bulk refilling orders, you receive special bonus reward credits depending on their initial volume.",
    },
    {
      q: "When will the referral credits be credited to my account?",
      a: "Your credits are automatically calculated and added to your profile immediately after your referred friend's first cylinder delivery or waste pickup is completed by our executives.",
    },
    {
      q: "How can I apply my referral credits?",
      a: "When booking a refill online or via WhatsApp support, choose 'Apply Credits' at the payment checkout screen. Credits will be automatically deducted from your refill cost.",
    },
  ];

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none";

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/refer.png"
            alt="Referral rewards program"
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
                <span className="text-[#198A32]">🌱</span>
                <span>SPREAD CLEAN ENERGY • EARN REWARDS</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">REFER FRIENDS,</span>
                <span className="text-[#0B4F2E] block">EARN ENERGY!</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                Help us divert plastic waste and spread clean cooking energy. Share Aazhyorin with your community and earn refill credits.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <Share2 className="w-8 h-8 text-[#198A32]" />, title: "Share Code", desc: "Unique Invite Code" },
                  { icon: <Gift className="w-8 h-8 text-[#198A32]" />, title: "Friends Save", desc: "₹150 Off Checkout" },
                  { icon: <Users className="w-8 h-8 text-[#198A32]" />, title: "You Earn", desc: "Free Refill Credits" },
                  { icon: <Star className="w-8 h-8 text-[#198A32]" />, title: "Eco Impact", desc: "Divert Plastic Waste" },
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
                  href="#referral-console"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('referral-console')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <Gift className="w-4 h-4 flex-shrink-0" />
                  <span>GET REFERRAL CODE</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/refer.png"
                alt="Referral rewards program"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Referral Sharing Console Card */}
      <div id="referral-console" className="container-page mt-14 scroll-mt-24">
        <div className="bg-[#EEF8EE]/60 border border-[#D8E2DA] rounded-[20px] p-6 md:p-8 shadow-sm flex flex-col md:flex-row gap-6 items-center justify-between max-w-4xl mx-auto">
          <div className="space-y-2 text-center md:text-left flex-1">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-display font-extrabold uppercase text-[#0B6B37] tracking-widest bg-white border border-green-200 py-1 px-3 rounded-full shadow-sm">
              <Gift className="h-3 w-3 fill-current" /> Referral Console
            </span>
            <h3 className="font-display font-extrabold text-lg text-[color:var(--primary-dark)] uppercase">
              Your Unique Referral Code
            </h3>
            <p className="text-xs text-muted-foreground max-w-md">
              Share this code with your contacts. When they enter it during checkout, they save ₹150
              and you earn credits!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <div className="flex items-center bg-white border border-[#D8E2DA] rounded-lg h-11 px-4 text-sm font-mono font-bold text-[color:var(--primary-dark)] shadow-inner tracking-wider justify-center">
              {referralCode}
            </div>

            <button
              onClick={handleCopy}
              className="h-11 rounded-lg border border-[#0B6B37] bg-white text-[#0B6B37] px-5 text-xs font-sans font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#0B6B37] hover:text-white shadow transition-all duration-200 active:scale-[0.98]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied Code!" : "Copy Code"}</span>
            </button>

            <a
              href={`https://wa.me/?text=Use%20my%20referral%20code%20${referralCode}%20to%20get%20flat%20%E2%82%B9150%20off%20your%20first%20EcoFuel%20cooking%20gas%20refill%20with%20Aazhyorin%20Cleantech!%20Sign%20up%20at%20http://localhost:8081`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 rounded-lg bg-[#0B6B37] text-white px-5 text-xs font-sans font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#084E2A] shadow transition-all duration-200 active:scale-[0.98]"
            >
              <Share2 className="h-4 w-4" />
              <span>Share Code</span>
            </a>
          </div>
        </div>

        {/* Steps Section */}
        <div className="mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="eyebrow">PROCESS</span>
            <h2 className="section-title mt-2">HOW IT WORKS</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 relative">
            {steps.map((s) => (
              <div
                key={s.n}
                className="rounded-xl border border-border p-6 text-center bg-white shadow-sm hover:shadow-md transition"
              >
                <div className="mx-auto h-12 w-12 rounded-full bg-[color:var(--sage)]/50 grid place-items-center text-sm font-display font-extrabold text-[color:var(--primary-dark)] mb-4">
                  {s.n}
                </div>
                <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase">
                  {s.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tiers Section */}
        <div className="mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="eyebrow">REWARD TIERS</span>
            <h2 className="section-title mt-2">REFERRAL REWARDS & TIERS</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {tiers.map((t) => (
              <div
                key={t.name}
                className="rounded-xl border border-border bg-white p-6 shadow-sm hover:shadow-lg transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-border/40 pb-3 mb-4">
                    <h4 className="font-display font-extrabold text-xs text-[color:var(--primary-dark)] uppercase">
                      {t.name}
                    </h4>
                    <span className="text-[10px] text-muted-foreground font-semibold uppercase">
                      {t.refers}
                    </span>
                  </div>

                  <div className="text-2xl font-display font-extrabold text-[color:var(--primary)]">
                    {t.rate}{" "}
                    <span className="text-[10px] text-muted-foreground font-semibold uppercase">
                      / Referral
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{t.benefit}</p>
                </div>

                <div className="mt-6 pt-3 border-t border-border/40 flex items-center gap-1 text-[9px] font-display font-bold text-muted-foreground uppercase tracking-wider">
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-current" />
                  <span>Unlocks at {t.refers.split(" ")[0]} referrals</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ SECTION */}
        <div className="mt-20 max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="eyebrow">ANSWERS</span>
            <h2 className="section-title mt-2">REFERRAL FAQS</h2>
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

        {/* Referral Page CTA Banner */}
        <section className="mt-20 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
            style={{ backgroundImage: `url(/images/hero/home-banner.webp)` }}
          />
          <div className="z-10 text-left">
            <h3 className="font-display font-extrabold text-white text-lg md:text-2xl uppercase tracking-wide">
              Read stories from active customers
            </h3>
            <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
              See how other residential users and restaurants have reduced cooking expenses and
              recycled waste using EcoFuel.
            </p>
          </div>
          <div className="z-10 shrink-0">
            <Link
              to="/reviews"
              className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
            >
              <span>Read Customer Reviews</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
