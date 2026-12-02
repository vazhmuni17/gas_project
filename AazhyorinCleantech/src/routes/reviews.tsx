import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Star,
  MessageSquare,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Award,
  Heart,
} from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/site/SafeImage";
import { websiteApi } from "@/lib/api";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Customer Reviews — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Read customer reviews on Aazhyorin EcoFuel and doorstep plastic waste pickup. Leave your feedback.",
      },
    ],
  }),
  component: ReviewsPage,
});

interface Review {
  id?: string;
  name?: string;
  customerName?: string;
  location: string;
  rating: number;
  service: string;
  date: string;
  comment: string;
  reviewText?: string;
  verified?: boolean;
  status?: "Pending" | "Approved" | "Published" | "Rejected" | "Hidden";
}

function ReviewsPage() {
  const [reviewsList, setReviewsList] = useState<Review[]>([]);

  const [form, setForm] = useState({
    name: "",
    location: "",
    rating: 5,
    service: "EcoFuel Cylinder Refill",
    comment: "",
  });

  useEffect(() => {
    websiteApi
      .getPublicReviews()
      .then((reviews) => setReviewsList(reviews || []))
      .catch(() => {
        // Keep existing empty review state if public feed cannot load
      });
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRatingChange = (stars: number) => {
    setForm((prev) => ({ ...prev, rating: stars }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.location || !form.comment) {
      toast.error("Please fill out all form fields.");
      return;
    }

    const payload = {
      customerName: form.name,
      reviewText: form.comment,
      rating: form.rating,
      category: form.service,
      status: "Pending",
      verified: false,
      platform: "Web",
    };

    try {
      const created = await websiteApi.submitReview(payload);
      setReviewsList((prev) => [
        {
          id: created.id,
          name: created.customerName || form.name,
          location: form.location,
          service: form.service,
          date: created.createdAt ? created.createdAt.split("T")[0] : new Date().toISOString().split("T")[0],
          comment: created.reviewText || form.comment,
          rating: created.rating ?? form.rating,
          status: created.status || "Pending",
          verified: created.verified ?? false,
        },
        ...prev,
      ]);

      toast.success("Thank you! Your review has been submitted successfully and is pending admin approval.");
      setForm({
        name: "",
        location: "",
        rating: 5,
        service: "EcoFuel Cylinder Refill",
        comment: "",
      });
    } catch (error) {
      toast.error("Unable to submit review right now. Please try again later.");
    }
  };

  const approvedReviews = reviewsList.filter(
    (review) => review.status === "Approved" || review.status === "Published" || review.verified,
  );
  const pendingReviews = reviewsList.filter((review) => review.status === "Pending");
  const totalApproved = approvedReviews.length;
  const totalPending = pendingReviews.length;
  const hasPendingReviews = totalPending > 0;
  const averageRating =
    totalApproved > 0
      ? (approvedReviews.reduce((sum, review) => sum + review.rating, 0) / totalApproved).toFixed(1)
      : null;
  const ratingBars = [5, 4, 3, 2, 1].map((stars) => {
    const count = approvedReviews.filter((review) => review.rating === stars).length;
    return {
      stars,
      percent: totalApproved > 0 ? Math.round((count / totalApproved) * 100) : 0,
      count,
    };
  });

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none";

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/reviews-hero.png"
            alt="Customer reviews and ratings"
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
                <span className="text-[#198A32]">🍃</span>
                <span>YOUR FEEDBACK • OUR FUTURE</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">YOUR REVIEW,</span>
                <span className="text-[#0B4F2E] block">OUR ENERGY!</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                Your feedback helps us improve and grow. Share your experience with Aazhyorin Cleantech and help us serve you better every day.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <Star className="w-8 h-8 text-[#198A32]" />, title: "Share Experience", desc: "Rate Flame & Service" },
                  { icon: <ShieldCheck className="w-8 h-8 text-[#198A32]" />, title: "Trusted Reviews", desc: "100% Verified Users" },
                  { icon: <MessageSquare className="w-8 h-8 text-[#198A32]" />, title: "Help Others", desc: "Guide New Buyers" },
                  { icon: <Heart className="w-8 h-8 text-[#198A32]" />, title: "Green Impact", desc: "Support Eco Future" },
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
                  href="#review-form"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <Star className="w-4 h-4 flex-shrink-0 fill-[#07552F]" />
                  <span>LEAVE A REVIEW</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/reviews-hero.png"
                alt="Customer reviews"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page mt-14">
        {/* Rating Overview and Submit Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Rating Summary Card */}
          <div className="rounded-[20px] bg-[color:var(--cream)]/40 border border-[#D8E2DA] p-6 shadow-sm hover:shadow-md transition">
            <h3 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-3 mb-4">
              Overall Rating
            </h3>
            <div className="flex items-center gap-3">
              <div className="font-display font-extrabold text-5xl text-[color:var(--primary-dark)]">
                {averageRating ?? "—"}
              </div>
              <div>
                <div className="flex text-amber-500">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <div className="text-[10px] text-muted-foreground font-semibold uppercase mt-1">
                  {totalApproved > 0
                    ? `${totalApproved} Approved Review${totalApproved > 1 ? "s" : ""}`
                    : "No approved reviews yet"}
                </div>
                {totalPending > 0 && (
                  <div className="mt-2 text-[10px] text-amber-700 font-semibold uppercase">
                    {totalPending} review{totalPending > 1 ? "s" : ""} pending approval
                  </div>
                )}
              </div>
            </div>

            {totalApproved > 0 && (
              <div className="mt-6 space-y-2">
                {ratingBars.map((bar) => (
                  <div key={bar.stars} className="flex items-center gap-3 text-xs">
                    <span className="w-10 font-medium text-[color:var(--primary-dark)]">
                      {bar.stars} Star
                    </span>
                    <div className="flex-1 h-2 rounded bg-slate-100 overflow-hidden">
                      <div className="h-full bg-amber-500" style={{ width: `${bar.percent}%` }} />
                    </div>
                    <span className="w-8 text-right text-muted-foreground">{bar.percent}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Review Input Submission Card */}
          <div className="rounded-[20px] bg-[#EEF8EE]/60 border border-[#D8E2DA] p-6 shadow-sm hover:shadow-md transition lg:col-span-2">
            <h3 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase border-b border-[#D8E2DA] pb-3 mb-4">
              Share Your Feedback
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    placeholder="Enter your name"
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Location (City) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleInputChange}
                    placeholder="e.g. Coimbatore"
                    className={inputClasses}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Service Used
                  </label>
                  <select
                    name="service"
                    value={form.service}
                    onChange={handleInputChange}
                    className={inputClasses}
                  >
                    <option value="EcoFuel Cylinder Refill">EcoFuel Cylinder Refill</option>
                    <option value="Doorstep Waste Pickup">Doorstep Waste Pickup</option>
                    <option value="Corporate/Partnership">Corporate Partnership</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Your Rating
                  </label>
                  <div className="flex gap-1.5 items-center mt-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleRatingChange(s)}
                        className={`p-1 rounded transition-colors ${s <= form.rating ? "text-amber-500" : "text-gray-300 hover:text-amber-400"
                          }`}
                      >
                        <Star className="h-6 w-6 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                  Review Comment <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="comment"
                  value={form.comment}
                  onChange={handleInputChange}
                  placeholder="Share your experience (valve safety, flame efficiency, pickup service, etc.)"
                  className={`${inputClasses} h-20 py-2.5 resize-none`}
                />
              </div>

              <button
                type="submit"
                className="btn-primary btn-primary-hover bg-[color:var(--primary-dark)] text-white font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[color:var(--primary)] shadow-md w-full justify-center"
              >
                <MessageSquare className="h-4.5 w-4.5" /> Submit Review Feedback
              </button>
            </form>
          </div>
        </div>

        {/* Reviews List */}
        <div className="mt-14">
          {totalPending > 0 && (
            <div className="rounded-[24px] border border-amber-200 bg-amber-50 p-6 shadow-sm mb-8 text-sm text-amber-900">
              <div className="font-bold text-sm mb-2">Your review is pending approval</div>
              <p className="leading-relaxed">
                We received your feedback successfully. It will appear here once the admin verifies and publishes it.
              </p>
            </div>
          )}

          {pendingReviews.length > 0 && (
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-6 shadow-sm mb-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase tracking-wider">
                  Pending Reviews
                </h3>
                <span className="text-[10px] uppercase tracking-wider text-amber-700 font-bold">
                  {pendingReviews.length} Waiting Approval
                </span>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {pendingReviews.map((r, idx) => (
                  <div
                    key={`pending-${idx}`}
                    className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm transition"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-[11px] font-bold uppercase text-amber-700">Pending</div>
                      <div className="text-[10px] text-slate-500">{r.date}</div>
                    </div>
                    <div className="font-semibold text-sm text-[color:var(--primary-dark)] mb-2">{r.name || r.customerName || 'Anonymous'}</div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-3">{r.location} • {r.service}</div>
                    <div className="flex text-amber-500 gap-1 mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-current' : 'text-gray-200'}`}
                        />
                      ))}
                    </div>
                    <p className="text-xs md:text-sm text-slate-600 leading-relaxed italic">
                      "{r.comment || r.reviewText}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h3 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase tracking-wider pl-2 mb-6 border-l-4 border-[color:var(--primary)]">
            Verified Reviews
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {approvedReviews.length > 0 ? (
              approvedReviews.map((r, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border bg-white p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="font-display font-bold text-xs text-[color:var(--primary-dark)] uppercase">
                        {r.name || r.customerName || 'Anonymous'}
                      </div>
                      <span className="text-[10px] text-muted-foreground">{r.date}</span>
                    </div>
                    <div className="text-[9px] text-muted-foreground font-semibold uppercase mt-0.5">
                      {r.location} &bull;{" "}
                      <span className="text-[color:var(--primary)]">{r.service}</span>
                    </div>

                    <div className="flex text-amber-500 mt-2.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${i < r.rating ? "fill-current" : "text-gray-200"}`}
                        />
                      ))}
                    </div>

                    <p className="text-xs md:text-sm text-muted-foreground mt-3 leading-relaxed font-sans italic">
                      "{r.comment || r.reviewText}"
                    </p>
                  </div>

                  {r.verified && (
                    <div className="mt-4 pt-3 border-t border-border/40 flex items-center gap-1.5 text-[9px] font-display font-bold text-[#0B6B37] uppercase tracking-wider">
                      <CheckCircle className="h-3.5 w-3.5 fill-current" />
                      <span>Verified customer review</span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="md:col-span-2 space-y-4">
                <div className="rounded-xl border border-border bg-white p-6 shadow-sm text-sm text-muted-foreground">
                  There are no approved customer reviews yet. Submit yours above and it will appear once verified by the team.
                </div>
                {totalPending > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 shadow-sm text-sm text-amber-900">
                    You have {totalPending} pending review{totalPending > 1 ? "s" : ""} waiting for admin approval.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Customer Success Stories */}
        <div className="mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="eyebrow">SUCCESS STORIES</span>
            <h2 className="section-title mt-2">COMMUNITY RECYCLING SUCCESS</h2>
          </div>

          <div className="rounded-2xl border border-border bg-slate-50 overflow-hidden grid lg:grid-cols-2 gap-8 items-center p-6 md:p-8">
            <div className="h-64 md:h-80 w-full relative rounded-xl overflow-hidden shadow">
              <SafeImage
                src="/images/hero/waste-banner.webp"
                alt="Green residential neighborhood"
                className="absolute inset-0 w-full h-full object-cover"
                fallbackHeight="h-full"
              />
            </div>
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-display font-extrabold uppercase text-[#0B6B37] tracking-widest bg-green-50 border border-green-200 py-1 px-3 rounded-full">
                <Heart className="h-3 w-3 fill-current" /> Green Society Drive
              </div>
              <h3 className="font-display font-extrabold text-xl text-[color:var(--primary-dark)] uppercase leading-tight">
                Coimbatore Golden Enclave diverted 2,000+ kg of plastic
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground leading-relaxed font-sans">
                By organizing a bi-weekly collection, the residents of Golden Enclave gathered and
                pre-sorted over two tonnes of dry packaging and bottle waste. In return for their
                green initiative, Aazhyorin delivered subsidized clean EcoFuel cooking cylinders
                back to the community's commercial dining hall and staff quarters, closing the
                circle.
              </p>
              <ul className="space-y-2 text-xs md:text-sm">
                {[
                  "2,150 kg of plastic diverted from landfill dumps",
                  "Reduced local municipal waste collection footprint by 15%",
                  "Provided 80+ hours of clean commercial cooking fuel",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 items-center text-[color:var(--primary-dark)] font-medium"
                  >
                    <Award className="h-4.5 w-4.5 text-[color:var(--primary)] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Reviews Page CTA Banner */}
        <section className="mt-20 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
            style={{ backgroundImage: `url(/images/hero/home-banner.webp)` }}
          />
          <div className="z-10 text-left">
            <h3 className="font-display font-extrabold text-white text-lg md:text-2xl uppercase tracking-wide">
              Become a Franchise or Distributor Partner
            </h3>
            <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
              Distribute Aazhyorin EcoFuel cylinders in your suburb or own a collection center.
              Build a greener, profitable future with us.
            </p>
          </div>
          <div className="z-10 shrink-0">
            <Link
              to="/partner"
              className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
            >
              <span>View Partner Programs</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
