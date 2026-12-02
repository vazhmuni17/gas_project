import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import {
  Tag,
  Percent,
  Award,
  Truck,
  Gift,
  Calendar,
  Flame,
  Sparkles,
  Clock,
  Copy,
  Check,
  HelpCircle,
  TrendingUp,
  Users,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Building2,
  DollarSign,
  ArrowUpRight,
  Info,
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle2,
  Mail,
  Zap,
  Scale,
  RefreshCw,
  MapPin,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/site/SafeImage";
import { isValidEmail } from "@/lib/form-validation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { websiteApi } from "@/lib/api";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Offers & Promotions — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Explore active offers, promotional codes, referral programs, and loyalty rewards on EcoFuel cylinders and plastic recycling at Aazhyorin Cleantech.",
      },
      {
        property: "og:title",
        content: "Offers & Promotions — Aazhyorin Cleantech",
      },
      {
        property: "og:description",
        content:
          "Save on cooking fuel while protecting the environment. Check out our latest promo codes and seasonal campaigns.",
      },
    ],
  }),
  component: OffersPage,
});

// Categories for Rounded Pills
const QUICK_CATEGORIES = [
  { id: "all", label: "All Offers" },
  { id: "lpg-booking", label: "LPG Booking" },
  { id: "lpg-refill", label: "LPG Refill" },
  { id: "plastic-waste", label: "Plastic Waste" },
  { id: "combo", label: "Combo Offers" },
  { id: "cashback", label: "Cashback" },
  { id: "coupons", label: "Coupons" },
  { id: "seasonal", label: "Seasonal" },
  { id: "festival", label: "Festival" },
  { id: "referral", label: "Referral" },
  { id: "loyalty", label: "Loyalty Rewards" },
] as const;

type CategoryId = (typeof QUICK_CATEGORIES)[number]["id"];

interface OfferData {
  id: string;
  title: string;
  desc: string;
  badge: string;
  typeBadge: string;
  badgeColor: string;
  code: string;
  validity: string;
  img: string;
  categories: string[];
}



// Seasonal Campaign Data
const SEASONAL_CAMPAIGNS = [
  {
    name: "Diwali Special",
    text: "Clean Flame, Smoke-Free Kitchen",
    desc: "Get flat ₹150 off on EcoFuel gas cylinder refills.",
    bg: "bg-orange-50/40 border-orange-200",
  },
  {
    name: "Pongal harvest",
    text: "Traditional Eco-Harvest",
    desc: "Bonus ₹50 cashback points on recycling agricultural plastic sheets.",
    bg: "bg-amber-50/40 border-amber-200",
  },
  {
    name: "Christmas Gift",
    text: "Winter Savings Bonanza",
    desc: "Free regulator safety hose replacement on connection connection setup.",
    bg: "bg-red-50/40 border-red-200",
  },
  {
    name: "New Year Resolution",
    text: "Divert Plastic Pledge",
    desc: "Collect 15kg plastic, get 15% discount code voucher.",
    bg: "bg-blue-50/40 border-blue-200",
  },
  {
    name: "Independence Day",
    text: "Green Freedom Drive",
    desc: "Double loyalty reward points earned on all waste schedules.",
    bg: "bg-emerald-50/40 border-emerald-200",
  },
  {
    name: "Republic Day",
    text: "Patriotic Recycling Campaign",
    desc: "Zero delivery fees on single cylinder bookings.",
    bg: "bg-indigo-50/40 border-indigo-200",
  },
  {
    name: "Rainy Season Offers",
    text: "Monsoon Safety Check",
    desc: "Complimentary burner regulator health inspection with refill orders.",
    bg: "bg-slate-50 border-slate-200",
  },
  {
    name: "Summer LPG Discount",
    text: "Cool Savings Beat The Heat",
    desc: "Flat ₹70 discount on bookings placed via our Whatsapp portal.",
    bg: "bg-yellow-50/40 border-yellow-200",
  },
];

// Customer reviews
const REVIEWS_DATA = [
  {
    name: "Ramesh Kumar",
    role: "Regular Customer",
    stars: 5,
    text: "Aazhyorin's EcoFuel gas refilling is highly cost-effective, and their plastic pickup service is extremely smooth. I earned ₹100 cashback on my very first collection drop!",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
    verified: true,
  },
  {
    name: "Priyanka Sen",
    role: "Home Baker",
    stars: 5,
    text: "We book LPG refills weekly for our home bakery. Switching to EcoFuel helped us reduce cost by 15%, and we love that it is made from recycled plastic. Highly recommended!",
    img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
    verified: true,
  },
  {
    name: "Anand Murugan",
    role: "Green Advocate",
    stars: 5,
    text: "Referral and loyalty programs are amazing. My silver membership gives me free safety checks and high point returns on recycling. The customer support is very responsive.",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120",
    verified: true,
  },
];

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  dx: string;
  dy: string;
}

function OffersPage() {
  const [copiedCodes, setCopiedCodes] = useState<Record<string, boolean>>({});
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [apiOffers, setApiOffers] = useState<OfferData[]>([]);
  const [rawPromotions, setRawPromotions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 12, minutes: 45, seconds: 0 });
  const [reviewIndex, setReviewIndex] = useState(0);
  const [confettiParticles, setConfettiParticles] = useState<ConfettiParticle[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  useEffect(() => {
    setIsLoading(true);
    
    const loadPromotionsData = (apiData: any) => {
      const cachedStr = typeof window !== 'undefined' ? localStorage.getItem('aaz_promotions_fallback') : null;
      let localItems: any[] = [];
      if (cachedStr) {
        try { localItems = JSON.parse(cachedStr); } catch (e) {}
      }

      let listToUse: any[] = [];
      if (Array.isArray(localItems) && localItems.length > 0) {
        listToUse = localItems;
      } else if (Array.isArray(apiData) && apiData.length > 0) {
        listToUse = apiData;
      }

      setRawPromotions(listToUse);
      const mapped: OfferData[] = listToUse.map((item: any) => {
        const typeNorm = String(item.type || '').toLowerCase();
        const itemCategories: string[] = ['all'];
        if (typeNorm.includes('cashback')) itemCategories.push('cashback');
        if (typeNorm.includes('referral')) itemCategories.push('referral');
        if (typeNorm.includes('festival')) itemCategories.push('festival');
        if (typeNorm.includes('coupon')) itemCategories.push('coupons');
        if (typeNorm.includes('flash')) itemCategories.push('combo', 'seasonal');
        if (typeNorm.includes('lpg') || typeNorm.includes('refill')) itemCategories.push('lpg-refill', 'lpg-booking');
        if (Array.isArray(item.categories)) {
          itemCategories.push(...item.categories);
        }

        return {
          id: item.id || item.couponCode || Math.random().toString(36).slice(2),
          title: item.title || item.name || 'Special Offer',
          desc: item.description || item.desc || item.subtitle || '',
          badge: item.discountType === 'Percentage'
            ? `${item.discountValue ?? 0}% OFF`
            : item.discountType === 'Flat Rate'
            ? `₹${item.discountValue ?? 0} OFF`
            : item.couponCode || 'Save Now',
          typeBadge: item.type || item.badge || 'Promotional Offer',
          badgeColor: item.badgeColor || 'bg-emerald-600 text-white',
          code: item.couponCode || item.code || '',
          validity: item.endDate
            ? `Valid till ${new Date(item.endDate).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}`
            : item.validity || 'Valid while stocks last',
          img: item.bannerUrl || item.thumbnailUrl || item.mobileBannerUrl || item.img || '/images/banners/offers.png',
          categories: Array.from(new Set(itemCategories)),
        };
      });
      setApiOffers(mapped);
    };

    websiteApi.getPublicPromotions()
      .then((data) => {
        loadPromotionsData(data);
      })
      .catch(() => {
        loadPromotionsData([]);
      })
      .finally(() => {
        setIsLoading(false);
      });

    const handleStorage = () => {
      loadPromotionsData([]);
    };

    const handleWindowMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'AAZ_PROMOTIONS_SYNC' && Array.isArray(event.data.payload)) {
        try {
          localStorage.setItem('aaz_promotions_fallback', JSON.stringify(event.data.payload));
          loadPromotionsData(event.data.payload);
        } catch (e) {}
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('message', handleWindowMessage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('message', handleWindowMessage);
    };
  }, []);

  const offers = apiOffers;
   // only use live data — do not fallback to FEATURED_OFFERS

  // Countdown timer logic
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = (code: string, e: React.MouseEvent) => {
    navigator.clipboard.writeText(code);
    setCopiedCodes((prev) => ({ ...prev, [code]: true }));
    toast.success(`Coupon code "${code}" copied to clipboard!`);

    // Trigger local HTML/CSS particles confetti on click coordinates
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const colors = ["#b6d936", "#0B6B37", "#ffc400", "#198a32", "#3b82f6"];
    const particles: ConfettiParticle[] = Array.from({ length: 24 }).map((_, i) => ({
      id: Math.random() + i,
      x: x,
      y: y,
      color: colors[Math.floor(Math.random() * colors.length)],
      dx: `${(Math.random() - 0.5) * 160}px`,
      dy: `${(Math.random() - 0.5) * 160 - 40}px`,
    }));

    setConfettiParticles((prev) => [...prev, ...particles]);
    setTimeout(() => {
      setConfettiParticles((prev) => prev.filter((p) => !particles.find((np) => np.id === p.id)));
    }, 1000);

    setTimeout(() => {
      setCopiedCodes((prev) => ({ ...prev, [code]: false }));
    }, 2500);
  };

  const handleScrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleNewsletterSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = newsletterEmail.trim();
    if (!trimmedEmail) {
      toast.error("Please enter your email address to subscribe.");
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    toast.success("Subscribed successfully! Watch out for exclusive weekly deals in your inbox.");
    setNewsletterEmail("");
  };

  // Filter cards based on Category Pill
  const filteredOffers = offers.filter((offer) =>
    offer.categories.includes(activeCategory),
  );

  return (
    <div className="bg-[#FAFDFB] min-h-screen text-[#222222] relative overflow-hidden font-sans">
      {/* Floating leaves animation background details */}
      <div className="absolute top-[10%] left-[5%] pointer-events-none text-emerald-600/10 animate-float-leaf select-none">
        <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
          <path d="M17 2C8 4 9 15 9 15S20 14 22 6C23.5 0 17 2 17 2ZM13 9C10 7 9 4 9 4S12 5 14 7C16 9 16 11 16 11S15 11 13 9Z" />
        </svg>
      </div>
      <div className="absolute top-[35%] right-[8%] pointer-events-none text-emerald-600/10 animate-float-slow select-none">
        <svg className="w-12 h-12 fill-current" viewBox="0 0 24 24">
          <path d="M17 2C8 4 9 15 9 15S20 14 22 6C23.5 0 17 2 17 2ZM13 9C10 7 9 4 9 4S12 5 14 7C16 9 16 11 16 11S15 11 13 9Z" />
        </svg>
      </div>
      <div className="absolute bottom-[20%] left-[4%] pointer-events-none text-emerald-600/5 animate-float-leaf select-none">
        <svg className="w-10 h-10 fill-current" viewBox="0 0 24 24">
          <path d="M17 2C8 4 9 15 9 15S20 14 22 6C23.5 0 17 2 17 2ZM13 9C10 7 9 4 9 4S12 5 14 7C16 9 16 11 16 11S15 11 13 9Z" />
        </svg>
      </div>

      {/* 1. HERO BANNER — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/banners/offers.png"
            alt="Exclusive Offers and Promotions"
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
                <span className="text-[#198A32]">🎁</span>
                <span>EXCLUSIVE DEALS • BIG SAVINGS</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">OFFERS &</span>
                <span className="text-[#0B4F2E] block">PROMOTIONS</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                Best deals on pure and safe cooking gas. Grab active promo codes, cashback vouchers, and referral rewards before they expire!
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <Tag className="w-8 h-8 text-[#198A32]" />, title: "Instant Discounts", desc: "Flat Rate Off" },
                  { icon: <Gift className="w-8 h-8 text-[#198A32]" />, title: "Reward Vouchers", desc: "Cashback Points" },
                  { icon: <Sparkles className="w-8 h-8 text-[#198A32]" />, title: "Seasonal Deals", desc: "Diwali & Festivals" },
                  { icon: <Truck className="w-8 h-8 text-[#198A32]" />, title: "Free Shipping", desc: "Doorstep Delivery" },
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
                  href="#featured-offers"
                  onClick={(e) => {
                    e.preventDefault();
                    handleScrollToSection("featured-offers");
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <Tag className="w-4 h-4 flex-shrink-0" />
                  <span>CLAIM OFFERS NOW</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/banners/offers.png"
                alt="Offers and Promotions"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* QUICK OFFER CATEGORIES PILLS */}
      <section className="py-8 bg-white border-b border-[#D8E2DA]">
        {/* Horizontal Category quick links grid mockup at very top of sections */}
        <div className="container-page max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            {
              label: "Shop LPG",
              text: "Get new cylinders with discounts",
              url: "/new-gas-connection",
              icon: "/images/banners/cylinder.png",
              linkText: "Shop Now",
            },
            {
              label: "Refill LPG",
              text: "Refill your cylinder & save more",
              url: "/ecofuel-cylinders",
              icon: "/images/banners/cylinder.png",
              linkText: "Refill Now",
            },
            {
              label: "Plastic Waste",
              text: "Exchange plastic & earn rewards",
              url: "/plastic-waste-collection",
              icon: "/images/banners/recycle-bag.png",
              linkText: "Exchange Now",
            },
            {
              label: "Combo Offers",
              text: "Best combos for home & planet",
              url: "#featured-offers",
              icon: "/images/banners/combo.png",
              linkText: "View Combos",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex gap-4 p-4 border border-[#D8E2DA] rounded-2xl bg-[#FAFDFB] hover:shadow-sm transition-all group"
            >
              <div className="w-14 h-14 shrink-0 flex items-center justify-center rounded-xl bg-white border border-[#D8E2DA] overflow-hidden">
                <SafeImage
                  src={item.icon}
                  alt={item.label}
                  className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-extrabold text-xs text-[#123D27] uppercase">
                  {item.label}
                </h4>
                <p className="text-[10px] text-muted-foreground leading-snug">{item.text}</p>
                {item.url.startsWith("#") ? (
                  <button
                    onClick={() => handleScrollToSection(item.url.substring(1))}
                    className="text-[10px] font-bold text-[#0B6B37] hover:underline flex items-center gap-0.5"
                  >
                    {item.linkText} <span className="text-xs">→</span>
                  </button>
                ) : (
                  <Link
                    to={item.url}
                    className="text-[10px] font-bold text-[#0B6B37] hover:underline flex items-center gap-0.5"
                  >
                    {item.linkText} <span className="text-xs">→</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="container-page">
          <div className="text-center mb-6">
            <h3 className="font-display font-extrabold text-base text-[#123D27] uppercase tracking-wide">
              Top Offers for You
            </h3>
            <div className="h-0.5 w-8 bg-[#0B6B37] mx-auto mt-1" />
          </div>

          {/* Quick Rounded categories pills selector */}
          <div className="flex flex-wrap justify-center gap-2 max-w-5xl mx-auto overflow-x-auto pb-2">
            {QUICK_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full border text-[11px] font-display font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap
                    ${
                      isSelected
                        ? "bg-[#123D27] text-white border-[#123D27] shadow-xs"
                        : "bg-white text-muted-foreground hover:text-foreground border-[#D8E2DA]"
                    }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. FEATURED OFFERS */}
      <section id="featured-offers" className="py-16 container-page">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className="group relative rounded-2xl border border-border bg-white p-5 flex flex-col justify-between shadow-2xs transition-all duration-300 animate-pulse"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="h-3 w-24 bg-[#EEF8EE] rounded" />
                    <span className="h-5 w-14 bg-[#EEF8EE] rounded" />
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="h-5 w-40 bg-[#EEF8EE] rounded" />
                      <div className="h-3 w-32 bg-[#EEF8EE] rounded" />
                    </div>
                    <div className="w-18 h-18 shrink-0 rounded-xl bg-[#F6F9F6] border border-[#EEF8EE]" />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#D8E2DA]/60 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="h-3 w-20 bg-[#EEF8EE] rounded" />
                    <div className="h-3 w-36 bg-[#EEF8EE] rounded" />
                  </div>
                  <div className="h-8 w-28 bg-[#EEF8EE] rounded" />
                </div>
              </div>
            ))
          ) : filteredOffers.length === 0 ? (
            <div className="col-span-full py-12 text-center text-muted-foreground text-xs font-semibold bg-white border border-[#D8E2DA] rounded-2xl">
              No promotions active under this category filter.
            </div>
          ) : (
            filteredOffers.map((offer) => (
              <div
                key={offer.id}
                className="group relative rounded-2xl border border-border bg-white p-5 flex flex-col justify-between shadow-2xs hover:shadow-lg hover:-translate-y-1 hover:border-[#0B6B37]/25 transition-all duration-300"
              >
                {/* Float leaves animation card glows */}
                <div className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-[#0B6B37]/10 transition-colors pointer-events-none" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      {offer.typeBadge}
                    </span>
                    <Badge
                      className={`${offer.badgeColor} border-none font-extrabold text-[10px] px-2 py-0.5 rounded`}
                    >
                      {offer.badge}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <div className="space-y-1 flex-1">
                      <h4 className="font-display font-extrabold text-base text-[#123D27] uppercase leading-snug">
                        {offer.title}
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">{offer.desc}</p>
                    </div>
                    <div className="w-18 h-18 shrink-0 flex items-center justify-center rounded-xl bg-slate-50 border border-[#D8E2DA] overflow-hidden">
                      <SafeImage
                        src={offer.img}
                        alt={offer.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#D8E2DA]/60 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-muted-foreground">Code:</span>
                      <button
                        onClick={(e) => handleCopy(offer.code, e)}
                        className="font-mono font-extrabold text-xs text-[#0B6B37] hover:underline cursor-pointer bg-[#EEF8EE] px-2 py-0.5 rounded border border-[#D8E2DA] relative"
                      >
                        {offer.code}
                        {/* Render Local Click confetti particles */}
                        {confettiParticles.map((p) => (
                          <span
                            key={p.id}
                            className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
                            style={
                              {
                                "--dx": p.dx,
                                "--dy": p.dy,
                                backgroundColor: p.color,
                                left: `${p.x}px`,
                                top: `${p.y}px`,
                                animation:
                                  "confetti-fall 0.8s cubic-bezier(0.1, 0.8, 0.3, 1) forwards",
                              } as React.CSSProperties
                            }
                          />
                        ))}
                      </button>
                    </div>
                    <span className="block text-[9px] text-muted-foreground">{offer.validity}</span>
                  </div>

                  <button
                    onClick={(e) => handleCopy(offer.code, e)}
                    className="inline-flex items-center gap-1 bg-[#123D27] hover:bg-[#0b6b37] text-white font-display text-[9px] font-bold uppercase tracking-wider py-2 px-4 rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedCodes[offer.code] ? (
                      <>
                        <Check className="h-3 w-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Code
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 3. LIMITED TIME DEALS */}
      <section className="py-12 bg-gradient-to-r from-[#123D27] to-[#0A2618] text-white relative overflow-hidden">
        {/* Floating leaf icon */}
        <div className="absolute right-[15%] bottom-[-10px] text-white/5 pointer-events-none select-none">
          <svg className="w-48 h-48 fill-current" viewBox="0 0 24 24">
            <path d="M17 2C8 4 9 15 9 15S20 14 22 6C23.5 0 17 2 17 2ZM13 9C10 7 9 4 9 4S12 5 14 7C16 9 16 11 16 11S15 11 13 9Z" />
          </svg>
        </div>

        <div className="container-page max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="space-y-3 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 bg-[#ffc400] text-black text-[9px] font-display font-extrabold uppercase px-2.5 py-1 rounded-full tracking-widest animate-bounce">
              <Zap className="h-3 w-3 fill-current" /> Flash Sale Active
            </div>
            <h3 className="font-display font-extrabold text-2xl md:text-3xl uppercase tracking-wide leading-tight">
              LIMITED TIME FLASH DEALS!
            </h3>
            <p className="text-white/70 text-xs max-w-md">
              Grab these massive discounts before the timer strikes zero. We refresh flash deals
              every weekend based on municipal collections.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-display font-bold uppercase tracking-widest text-center text-white/60">
              Offer Ends In:
            </div>
            <div className="flex gap-2.5">
              {[
                { value: timeLeft.days, label: "Days" },
                { value: timeLeft.hours, label: "Hours" },
                { value: timeLeft.minutes, label: "Mins" },
                { value: timeLeft.seconds, label: "Secs" },
              ].map((t, idx) => (
                <div
                  key={idx}
                  className="bg-white/10 backdrop-blur-xs border border-white/15 w-16 h-16 rounded-xl flex flex-col items-center justify-center"
                >
                  <span className="font-display font-extrabold text-lg md:text-xl text-[#ffc400] tabular-nums">
                    {String(t.value).padStart(2, "0")}
                  </span>
                  <span className="text-[8px] font-semibold uppercase tracking-wider text-white/60">
                    {t.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. COUPON SECTION */}
      <section className="py-16 container-page">
        <div className="max-w-2xl mx-auto text-center mb-12 space-y-2">
          <span className="inline-flex items-center gap-1 text-[9px] font-display font-extrabold uppercase tracking-widest text-[#0B6B37] bg-[#EEF8EE] px-3 py-1 rounded-full border border-green-200">
            <Tag className="h-3.5 w-3.5" /> Coupon Center
          </span>
          <h2 className="font-display font-extrabold text-3xl text-[#123D27] uppercase">
            Exclusive Coupon Center
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Copy and apply coupons during checkout or order connection refills to unlock savings.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {rawPromotions.length === 0 ? (
            <div className="col-span-full py-12 text-center text-muted-foreground text-xs font-semibold bg-white border border-[#D8E2DA] rounded-2xl">
              No active coupons available right now. Create coupons in the Admin Panel to display them live here!
            </div>
          ) : (
            rawPromotions.map((item: any) => {
              const code = item.couponCode || item.code || 'ECODEAL';
              const discType = item.discountType || 'Percentage';
              const discVal = item.discountValue ?? 0;
              let discount = '';
              if (discType === 'Percentage') {
                discount = `${discVal}% OFF`;
              } else if (discType === 'Flat Rate') {
                discount = `₹${discVal} Flat Off`;
              } else {
                discount = `${discVal} ${discType}`;
              }
              const minOrder = item.minOrderValue && Number(item.minOrderValue) > 0
                ? `Min. purchase: ₹${item.minOrderValue}`
                : 'No minimum purchase';
              const validity = item.endDate ? `Valid till ${item.endDate}` : 'Limited time offer';

              return (
                <div
                  key={code + (item.id || '')}
                  className="relative overflow-hidden rounded-2xl border border-dashed border-[#D8E2DA] bg-[#FDFEFC] p-5 shadow-3xs hover:shadow-sm hover:border-[#0B6B37]/45 transition-all flex flex-col justify-between"
                >
                  {/* Ticket Edge punch outs */}
                  <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 bg-[#FAFDFB] border border-[#D8E2DA] rounded-full z-10" />
                  <div className="absolute right-[-8px] top-1/2 -translate-y-1/2 w-4 h-4 bg-[#FAFDFB] border border-[#D8E2DA] rounded-full z-10" />

                  <div className="space-y-3 px-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-display font-extrabold uppercase tracking-wider text-muted-foreground">
                        {item.type || 'Promotional Coupon'}
                      </span>
                      <Badge className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-extrabold text-[10px]">
                        {discount.split(" ")[0]}
                      </Badge>
                    </div>
                    <div className="font-display font-extrabold text-base text-[#123D27] uppercase leading-none">
                      {discount}
                    </div>
                    <div className="font-mono text-base font-bold bg-[#EEF8EE] border border-[#0B6B37]/10 py-1.5 px-3 rounded-lg text-center tracking-widest text-[#0B6B37]">
                      {code}
                    </div>
                    <div className="text-[10px] text-muted-foreground space-y-0.5 pt-1 border-t border-[#D8E2DA]/40">
                      <div className="flex justify-between">
                        <span>• {minOrder}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>• {validity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-dashed border-[#D8E2DA] px-2 flex justify-between gap-2">
                    <button
                      onClick={(e) => handleCopy(code, e)}
                      className="flex-1 bg-white hover:bg-slate-50 border border-[#D8E2DA] text-[#222222] text-[10px] font-display font-bold uppercase tracking-wider py-2 rounded-lg transition-colors cursor-pointer text-center relative"
                    >
                      {copiedCodes[code] ? "Copied" : "Copy"}
                      {/* Confetti particles */}
                      {confettiParticles.map((p) => (
                        <span
                          key={p.id}
                          className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
                          style={
                            {
                              "--dx": p.dx,
                              "--dy": p.dy,
                              backgroundColor: p.color,
                              left: `${p.x}px`,
                              top: `${p.y}px`,
                              animation: "confetti-fall 0.8s cubic-bezier(0.1, 0.8, 0.3, 1) forwards",
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </button>
                    <button
                      onClick={() => {
                        toast.success(`Coupon "${code}" applied! Directing to booking...`);
                        handleScrollToSection("featured-offers");
                      }}
                      className="flex-1 bg-[#123D27] hover:bg-[#0b6b37] text-white text-[10px] font-display font-bold uppercase tracking-wider py-2 rounded-lg transition-colors cursor-pointer text-center"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 5. PLASTIC REWARD SECTION */}
      <section className="py-16 bg-[#EEF8EE]/45 border-t border-b border-[#D8E2DA]">
        <div className="container-page max-w-5xl mx-auto">
          {/* Card exactly matches the mockup */}
          <div className="bg-white border border-[#D8E2DA] rounded-3xl p-6 md:p-10 shadow-sm grid lg:grid-cols-12 gap-8 items-center relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[color:var(--sage)] rounded-full blur-2xl opacity-40 -z-10" />

            <div className="lg:col-span-4 space-y-5">
              <h3 className="font-display font-extrabold text-3xl md:text-4xl text-[#123D27] uppercase leading-tight">
                Turn Plastic Into
                <br />
                <span className="text-[#0B6B37]">Rewards!</span>
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
                Give your plastic waste a second life and earn exciting rewards. Let's make India
                clean together.
              </p>
              <div className="pt-2">
                <Link
                  to="/book-pickup"
                  className="inline-flex items-center gap-2 bg-[#123D27] hover:bg-[#0b6b37] text-white font-display text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-lg shadow-sm transition-all"
                >
                  Schedule Pickup <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center items-center">
              <div className="relative w-44 h-44 flex items-center justify-center animate-float-slow">
                <SafeImage
                  src="/images/banners/recycle-bag.png"
                  alt="Plastic Waste Collection Bag"
                  className="w-full h-auto object-contain drop-shadow-md"
                  fallbackHeight="h-32"
                />
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#FAFDFB] border border-[#D8E2DA] rounded-2xl p-5 space-y-4 shadow-3xs">
              <h4 className="font-display font-extrabold text-xs text-[#123D27] uppercase border-b border-[#D8E2DA] pb-2 text-center">
                Earn Cashback Based on Plastic Weight
              </h4>
              <div className="space-y-2">
                {[
                  { range: "1 – 2 kg", reward: "₹10" },
                  { range: "2 – 5 kg", reward: "₹25" },
                  { range: "5 – 10 kg", reward: "₹50" },
                  { range: "10 kg & above", reward: "₹100" },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center text-xs border-b border-[#D8E2DA]/40 pb-1.5 last:border-0 last:pb-0"
                  >
                    <span className="text-[#555555] font-semibold">{row.range}</span>
                    <span className="font-mono font-extrabold text-[#0B6B37]">{row.reward}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1 pt-3 border-t border-[#D8E2DA]/60 text-center">
                <div className="space-y-1">
                  <div className="text-[14px] font-bold text-[#0B6B37]">Collect</div>
                  <div className="text-[8px] text-muted-foreground leading-tight">
                    We collect plastic from you
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[14px] font-bold text-[#0B6B37]">Weigh</div>
                  <div className="text-[8px] text-muted-foreground leading-tight">
                    Weigh & segregate responsibly
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[14px] font-bold text-[#0B6B37]">Earn</div>
                  <div className="text-[8px] text-muted-foreground leading-tight">
                    Earn cashback instantly
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW REWARDS WORK */}
      <section className="py-16 container-page">
        <div className="max-w-2xl mx-auto text-center mb-14 space-y-2">
          <h2 className="font-display font-extrabold text-2xl md:text-3xl text-[#123D27] uppercase">
            How It Works
          </h2>
          <div className="h-0.5 w-8 bg-[#0B6B37] mx-auto mt-1" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto relative">
          {[
            {
              step: "1",
              title: "Book / Order",
              desc: "Book LPG or schedule a plastic pickup.",
              icon: Clock,
            },
            {
              step: "2",
              title: "We Deliver / Collect",
              desc: "We deliver your LPG or collect the plastic.",
              icon: Truck,
            },
            {
              step: "3",
              title: "Weigh & Process",
              desc: "Plastic is weighed and processed.",
              icon: Scale,
            },
            {
              step: "4",
              title: "Earn Rewards",
              desc: "Get cashback in Aazhyorin wallet.",
              icon: RefreshCw,
            },
          ].map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white border border-[#D8E2DA] rounded-2xl p-6 text-center space-y-3 shadow-3xs relative group"
              >
                <div className="absolute top-[-15px] left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#0B6B37] text-white flex items-center justify-center font-display font-extrabold text-xs shadow-sm">
                  {item.step}
                </div>
                <div className="h-12 flex items-center justify-center text-[#0B6B37]">
                  <IconComp className="h-8 w-8 group-hover:scale-105 transition-transform" />
                </div>
                <h4 className="font-display font-extrabold text-xs text-[#123D27] uppercase">
                  {item.title}
                </h4>
                <p className="text-[11px] text-muted-foreground leading-normal px-2">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. SEASONAL CAMPAIGNS */}
      <section className="py-16 bg-[#F9FBF9] border-t border-b border-[#D8E2DA]">
        <div className="container-page">
          <div className="max-w-2xl mx-auto text-center mb-14 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-display font-extrabold uppercase tracking-widest text-[#0B6B37] bg-white border border-green-200 py-1 px-3 rounded-full">
              <Flame className="h-3.5 w-3.5 text-amber-500" /> Seasonal Campaigns
            </span>
            <h2 className="font-display font-extrabold text-3xl text-[#123D27] uppercase">
              Festival & Seasonal Campaigns
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We run dedicated regional campaigns to multiply your eco-savings throughout the
              calendar.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {SEASONAL_CAMPAIGNS.map((camp) => (
              <div
                key={camp.name}
                className={`border rounded-2xl p-5 shadow-3xs flex flex-col justify-between h-40 hover:scale-[1.02] transition-transform bg-white ${camp.bg}`}
              >
                <div className="space-y-1">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-[#0b6b37]">
                    {camp.name}
                  </div>
                  <h4 className="font-display font-extrabold text-sm uppercase text-[#123D27] leading-tight">
                    {camp.text}
                  </h4>
                  <p className="text-[10px] text-muted-foreground leading-relaxed mt-1">
                    {camp.desc}
                  </p>
                </div>
                <div className="text-[9px] font-display font-extrabold uppercase tracking-wide text-muted-foreground/80 border-t border-[#D8E2DA]/40 pt-2 flex items-center justify-between">
                  <span>Seasonal deal</span>
                  <ArrowUpRight className="h-3 w-3 text-[#0B6B37]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. REFER & EARN */}
      <section className="py-16 container-page">
        <div className="bg-[#EEF8EE]/60 border border-[#D8E2DA] rounded-[24px] p-6 md:p-10 shadow-3xs max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[9px] font-display font-extrabold uppercase text-[#0B6B37] tracking-widest bg-white border border-green-200 py-1 px-3 rounded-full">
                <Users className="h-3.5 w-3.5" /> Referral Program
              </span>
              <h3 className="font-display font-extrabold text-2xl md:text-3xl text-[#123D27] uppercase leading-tight">
                Invite Friends, Earn Wallet Cashback
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-lg">
                Invite your neighbors, friends, or local commercial bakeries. When they book their
                first connection connection or cylinder refill, both of you receive a rewards bonus.
              </p>
              <div className="flex items-center gap-3 pt-2 text-xs font-semibold text-[#123D27]">
                <CheckCircle2 className="h-4.5 w-4.5 text-[#0B6B37]" />
                <span>You get ₹150 credit</span>
                <span className="h-4 w-px bg-slate-300" />
                <CheckCircle2 className="h-4.5 w-4.5 text-[#0B6B37]" />
                <span>Your friend gets ₹150 discount</span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#D8E2DA] rounded-2xl p-5 space-y-4 shadow-3xs">
              <div className="space-y-1">
                <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                  Your Referral Code
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 font-mono font-bold text-xs bg-slate-50 border border-[#D8E2DA] rounded-lg px-3 py-2 text-[#222222]">
                    AAZHY82F9
                  </div>
                  <button
                    onClick={(e) => handleCopy("AAZHY82F9", e)}
                    className="p-2 border border-[#D8E2DA] rounded-lg hover:bg-slate-50 cursor-pointer transition-colors relative"
                    title="Copy Code"
                  >
                    {copiedCodes["AAZHY82F9"] ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4 text-[#0B6B37]" />
                    )}
                    {/* Confetti particles */}
                    {confettiParticles.map((p) => (
                      <span
                        key={p.id}
                        className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
                        style={
                          {
                            "--dx": p.dx,
                            "--dy": p.dy,
                            backgroundColor: p.color,
                            left: `${p.x}px`,
                            top: `${p.y}px`,
                            animation: "confetti-fall 0.8s cubic-bezier(0.1, 0.8, 0.3, 1) forwards",
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </button>
                </div>
              </div>
              <button
                onClick={(e) => handleCopy("https://aazhyorin.in/referral?code=AAZHY82F9", e)}
                className="w-full bg-[#123D27] hover:bg-[#0b6b37] text-white font-display text-xs font-bold uppercase tracking-wider h-10 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                Share Referral Link
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. LOYALTY PROGRAM */}
      <section className="py-16 bg-[#F2F7F4] border-t border-b border-[#D8E2DA]">
        <div className="container-page max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1 text-[9px] font-display font-extrabold uppercase tracking-widest text-[#0B6B37] bg-white px-3 py-1 rounded-full border border-green-200">
                <Award className="h-3.5 w-3.5 text-amber-500" /> Loyalty Program
              </span>
              <h3 className="font-display font-extrabold text-3xl text-[#123D27] uppercase leading-tight">
                Green Points Program
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Earn Green Points on every cylinder connection refill booking and every kilogram of
                household plastic waste collection drop. Use points to redeem free cylinders or
                exclusive partner deals.
              </p>

              {/* Progress bar mockup */}
              <div className="bg-white border border-[#D8E2DA] rounded-xl p-4 shadow-3xs space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#123D27]">Silver Earth Level</span>
                  <span className="font-mono font-bold text-[#0B6B37]">750 / 1500 Points</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0B6B37] to-[#b6d936] rounded-full"
                    style={{ width: "50%" }}
                  />
                </div>
                <div className="text-[10px] text-muted-foreground flex justify-between">
                  <span>Bronze (0 pts)</span>
                  <span>Gold Unlock (1500 pts)</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              {[
                {
                  name: "Bronze Eco",
                  points: "0 - 499 pts",
                  reward: "Standard priorities",
                  text: "Receive point rewards on plastic drop-offs and cylinders bookings.",
                },
                {
                  name: "Silver Earth",
                  points: "500 - 1499 pts",
                  reward: "Free Safety Hose",
                  text: "Silver members get free safety hose kits + delivery priority.",
                },
                {
                  name: "Gold Forest",
                  points: "1500 - 2999 pts",
                  reward: "₹100 Off Refills",
                  text: "Gold members save flat ₹100 on Refills + burner checks.",
                },
                {
                  name: "Platinum Sky",
                  points: "3000+ pts",
                  reward: "1 Free Cylinder Refill",
                  text: "Platinum members receive one complimentary refill voucher yearly.",
                },
              ].map((tier, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#D8E2DA] rounded-2xl p-4.5 shadow-3xs space-y-2 relative group hover:border-[#0B6B37]/25 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-display font-extrabold text-xs text-[#123D27] uppercase">
                      {tier.name}
                    </h4>
                    <span className="text-[8px] font-bold text-[#0B6B37] bg-[#EEF8EE] border border-green-200 px-2 py-0.5 rounded-full">
                      {tier.points}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-[#0b6b37]">{tier.reward}</div>
                  <p className="text-[10px] text-muted-foreground leading-normal">{tier.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. WHY CHOOSE AAZHYORIN */}
      <section className="py-16 container-page">
        <div className="max-w-2xl mx-auto text-center mb-14 space-y-2">
          <h2 className="font-display font-extrabold text-2xl md:text-3xl text-[#123D27] uppercase">
            Why Choose Aazhyorin
          </h2>
          <div className="h-0.5 w-8 bg-[#0B6B37] mx-auto mt-1" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {[
            {
              title: "100% Safe LPG",
              desc: "Highest grade commercial standards",
              icon: ShieldCheck,
            },
            {
              title: "Certified Cylinders",
              desc: "Rigorous quality certifications",
              icon: CheckCircle2,
            },
            {
              title: "Plastic Recycling",
              desc: "Empowering clean circular economy",
              icon: RefreshCw,
            },
            { title: "Secure Payments", desc: "Encrypted gateway checkouts", icon: Lock },
            { title: "Fast Delivery", desc: "Guaranteed doorstep prompt arrival", icon: Truck },
            { title: "24x7 Support", desc: "Helpful executive assistance desk", icon: Users },
            { title: "Eco Friendly", desc: "Zero smoke, low carbon output", icon: Sparkles },
            { title: "Verified Technicians", desc: "Safe setup connection checks", icon: Scale },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-[#D8E2DA] p-5 rounded-2xl text-center space-y-2 shadow-3xs hover:shadow-sm transition-all group"
              >
                <div className="h-10 w-10 mx-auto rounded-full bg-[#EEF8EE] border border-[#0B6B37]/10 flex items-center justify-center text-[#0B6B37]">
                  <Icon className="h-5 w-5 group-hover:scale-105 transition-transform" />
                </div>
                <h4 className="font-display font-extrabold text-[11px] text-[#123D27] uppercase tracking-wide">
                  {item.title}
                </h4>
                <p className="text-[9px] text-muted-foreground leading-normal">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. CUSTOMER REVIEWS CAROUSEL */}
      <section className="py-16 bg-[#EEF8EE]/20 border-t border-b border-[#D8E2DA]">
        <div className="container-page max-w-4xl mx-auto text-center">
          <div className="mb-10 space-y-2">
            <h2 className="font-display font-extrabold text-2xl md:text-3xl text-[#123D27] uppercase">
              Customer Reviews
            </h2>
            <div className="h-0.5 w-8 bg-[#0B6B37] mx-auto mt-1" />
          </div>

          <div className="relative bg-white border border-[#D8E2DA] rounded-3xl p-6 md:p-10 shadow-2xs max-w-2xl mx-auto">
            <div className="space-y-4">
              <div className="flex justify-center gap-1">
                {Array.from({ length: REVIEWS_DATA[reviewIndex].stars }).map((_, i) => (
                  <Star key={i} className="h-4.5 w-4.5 text-amber-400 fill-current" />
                ))}
              </div>
              <p className="text-xs md:text-sm text-muted-foreground italic leading-relaxed px-4">
                "{REVIEWS_DATA[reviewIndex].text}"
              </p>
              <div className="flex justify-center items-center gap-3">
                <img
                  src={REVIEWS_DATA[reviewIndex].img}
                  alt={REVIEWS_DATA[reviewIndex].name}
                  className="w-10 h-10 rounded-full object-cover border border-[#D8E2DA]"
                />
                <div className="text-left">
                  <div className="text-xs font-bold text-[#123D27]">
                    {REVIEWS_DATA[reviewIndex].name}
                  </div>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <span>{REVIEWS_DATA[reviewIndex].role}</span>
                    <span className="text-[9px] font-bold text-[#0B6B37] bg-[#EEF8EE] border border-green-200 px-1.5 py-0.2 rounded-full">
                      Verified Patron
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-center gap-3 mt-6">
              <button
                onClick={() =>
                  setReviewIndex((prev) => (prev === 0 ? REVIEWS_DATA.length - 1 : prev - 1))
                }
                className="w-8 h-8 rounded-full border border-[#D8E2DA] hover:bg-slate-50 flex items-center justify-center text-[#123D27] cursor-pointer transition-colors"
                aria-label="Previous Review"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  setReviewIndex((prev) => (prev === REVIEWS_DATA.length - 1 ? 0 : prev + 1))
                }
                className="w-8 h-8 rounded-full border border-[#D8E2DA] hover:bg-slate-50 flex items-center justify-center text-[#123D27] cursor-pointer transition-colors"
                aria-label="Next Review"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FAQ SECTION */}
      <section className="py-16 max-w-4xl mx-auto container-page">
        <div className="text-center mb-10 space-y-2">
          <h2 className="font-display font-extrabold text-2xl md:text-3xl text-[#123D27] uppercase">
            Frequently Asked Questions
          </h2>
          <div className="h-0.5 w-8 bg-[#0B6B37] mx-auto mt-1" />
        </div>

        <Accordion
          type="single"
          collapsible
          className="border border-[#D8E2DA] rounded-2xl px-4 bg-white shadow-3xs"
        >
          {[
            {
              q: "How does the plastic recycling cashback work?",
              a: "When you schedule a plastic waste pickup, our executives weigh the plastic at your doorstep. Based on the weights (e.g. 2-5kg, 5-10kg), cashback points are calculated and immediately credited to your Aazhyorin wallet. You can redeem these points during cylinder booking.",
            },
            {
              q: "How do I schedule a plastic pickup?",
              a: "You can click on the 'Schedule Pickup' button on this page, or schedule one via our dashboard or automated Whatsapp portal. Select a date and time slot, and our recycling team will collect it from your doorstep.",
            },
            {
              q: "How long is my coupon code valid?",
              a: "Each coupon card displays its expiry date (e.g. valid till 31 Jul 2026 or 31 Dec 2026). Make sure to copy and apply the coupon before it expires to enjoy discount rates.",
            },
            {
              q: "Can I use multiple coupon codes on a single refill booking?",
              a: "No, only one promotional code or referral credits reward can be applied on any single LPG Connection connection or cylinder booking invoice.",
            },
            {
              q: "What is the typical cylinder delivery timeline?",
              a: "Cylinder refills are delivered within 4 to 24 hours of booking, depending on the municipal ward. Urgent priority express delivery is available for Silver and Gold membership loyalty level holders.",
            },
          ].map((faq, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className={i === 4 ? "border-b-0" : "border-b-[#D8E2DA]/40"}
            >
              <AccordionTrigger className="text-xs md:text-sm font-display font-bold uppercase tracking-wider text-[#123D27] py-4">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* 13. NEWSLETTER */}
      <section className="py-12 bg-gradient-to-r from-[#123D27] to-[#0A2618] text-white">
        <div className="container-page max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left flex-1">
            <div className="flex justify-center md:justify-start items-center gap-2">
              <Mail className="h-5 w-5 text-[#b6d936]" />
              <h3 className="font-display font-extrabold text-base md:text-lg uppercase tracking-wide">
                Don't miss our best offers!
              </h3>
            </div>
            <p className="text-white/60 text-xs leading-relaxed max-w-sm">
              Subscribe to get exclusive weekly offers on LPG cylinders, refill savings, and
              recycling weight rewards.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubscribe}
            className="flex gap-2 w-full md:w-auto items-center shrink-0"
          >
            <input
              type="email"
              placeholder="Enter your email address"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#b6d936] focus:border-[#b6d936] w-full md:w-64"
              required
            />
            <button
              type="submit"
              className="bg-[#b6d936] hover:bg-[#9cb82c] text-black font-display font-bold text-xs uppercase px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer whitespace-nowrap"
            >
              SUBSCRIBE
            </button>
          </form>
        </div>
      </section>

      {/* Hidden Cross-Origin Sync Bridge for Admin Dashboard -> Client Sync */}
      <iframe
        src="http://localhost:3000/sync-bridge.html"
        style={{ display: 'none', width: 0, height: 0, border: 0 }}
        title="Sync Bridge"
      />
    </div>
  );
}
