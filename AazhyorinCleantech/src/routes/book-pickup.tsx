import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Truck,
  Calendar,
  Upload,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/site/SafeImage";
import { WasteCollectionTimeline } from "@/components/site/WasteCollectionTimeline";
import { useAuth, getSessionUser } from "@/lib/auth";
import { websiteApi } from "@/lib/api";
import {
  defaultPickupFormData,
  mapPickupFormDataToRequestBody,
  validatePickupFormData,
} from "@/lib/pickup";

export const Route = createFileRoute("/book-pickup")({
  head: () => ({
    meta: [
      { title: "Schedule a Plastic Waste Pickup — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Schedule a doorstep plastic waste pickup. We collect various plastic waste and convert it into clean cooking fuel.",
      },
    ],
  }),
  component: BookPickupPage,
});

function BookPickupPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState(defaultPickupFormData);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    setMounted(true);
    const user = getSessionUser();
    if (!user) {
      toast.info("Please login to schedule a waste pickup.");
      navigate({
        to: "/login",
        search: {
          redirect: "/book-pickup",
        },
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      emailAddress: prev.emailAddress || user.email || "",
      fullName: prev.fullName || user.name || "",
      mobileNumber: prev.mobileNumber || user.mobile || "",
    }));
  }, [navigate]);

  if (!mounted || (typeof window !== "undefined" && !localStorage.getItem("aazhyorin_auth_user"))) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-[color:var(--primary)] border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (name === "mobileNumber") {
      const digits = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: digits }));
      return;
    }
    if (name === "pincode") {
      const digits = value.replace(/\D/g, "").slice(0, 6);
      setFormData((prev) => ({ ...prev, [name]: digits }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      toast.success(`Selected image: ${e.target.files[0].name}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validatePickupFormData(formData);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = mapPickupFormDataToRequestBody(formData, getSessionUser());
      await websiteApi.schedulePlasticPickup(payload);
      toast.success(
        "Waste pickup request successfully scheduled! Our collection executive will contact you shortly.",
      );
      setFormData(defaultPickupFormData);
      setSelectedFile(null);
    } catch (error) {
      if (error instanceof Error && (error.message === 'SESSION_EXPIRED' || (error as any).status === 401)) {
        toast.error('Your session has expired. Please login again to continue.');
        navigate({ to: '/login', search: { redirect: '/book-pickup' } });
      } else {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to schedule pickup request. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none";

  const faqs = [
    {
      q: "Is there a minimum weight limit for doorstep pickup?",
      a: "Yes, for free doorstep household pickup, we request a minimum of 5 kg of plastic waste. If you have less than 5 kg, you can drop it at our nearest community collection drive or combine it with neighbors.",
    },
    {
      q: "Do I need to clean the plastic waste before handing it over?",
      a: "We request you to rinse food containers and empty any liquids. Clean, dry plastic helps us process it efficiently and safely into high-quality EcoFuel.",
    },
    {
      q: "What happens after the pickup executive collects the waste?",
      a: "The plastic waste is taken to our sorting facility, cleaned, shredded, and transformed using clean conversion technology into clean cooking EcoFuel cylinders.",
    },
    {
      q: "Is there any charge for the waste pickup service?",
      a: "No, our domestic doorstep plastic collection service is completely free as part of our green planet initiatives.",
    },
  ];

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/partner/hero-partner.png"
            alt="Doorstep Plastic Waste Pickup"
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
                <span className="text-[#198A32]">🚚</span>
                <span>FREE DOORSTEP RECYCLING COLLECTION</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">SCHEDULE</span>
                <span className="text-[#0B4F2E] block">PLASTIC PICKUP</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                We make recycling effortless. Select your waste type, preferred slot, and location. Our collection team will pick it up right from your doorstep.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <Truck className="w-8 h-8 text-[#198A32]" />, title: "Free Doorstep", desc: "Zero Pickup Fees" },
                  { icon: <Calendar className="w-8 h-8 text-[#198A32]" />, title: "Flexible Slots", desc: "Choose Your Time" },
                  { icon: <ShieldCheck className="w-8 h-8 text-[#198A32]" />, title: "Eco Converted", desc: "Made into EcoFuel" },
                  { icon: <ArrowRight className="w-8 h-8 text-[#198A32]" />, title: "Green Credit", desc: "Earn Reward Points" },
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
                  href="#pickup-form"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('pickup-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <Truck className="w-4 h-4 flex-shrink-0" />
                  <span>SCHEDULE PICKUP NOW</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/partner/hero-partner.png"
                alt="Waste collection truck"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      <div id="pickup-form" className="container-page mt-14 scroll-mt-24">
        {/* Full-width Booking Form Card */}
        <div className="w-full rounded-[20px] bg-[#EEF8EE]/60 border border-[#D8E2DA] p-7 md:p-8 shadow-sm flex flex-col hover:shadow-md transition-shadow duration-300">
          <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-condensed font-extrabold text-xl tracking-wide text-[#084E2A] uppercase border-b border-[#D8E2DA] pb-3 mb-4">
                Pickup Booking Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    value={formData.mobileNumber}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setFormData((prev) => ({ ...prev, mobileNumber: digits }));
                    }}
                    placeholder="Enter mobile number"
                    className={inputClasses}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="emailAddress"
                  value={formData.emailAddress}
                  onChange={handleInputChange}
                  placeholder="Enter email address (optional)"
                  className={inputClasses}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                  Pickup Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={handleInputChange}
                  placeholder="Flat No, Street, Area"
                  className={inputClasses}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    City <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className={inputClasses}
                  >
                    <option value="">Select City</option>
                    <option value="Coimbatore">Coimbatore</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Bangalore">Bangalore</option>
                    <option value="Kochi">Kochi</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className={inputClasses}
                  >
                    <option value="">Select State</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Pincode <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="pincode"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setFormData((prev) => ({ ...prev, pincode: digits }));
                    }}
                    placeholder="Pincode"
                    className={inputClasses}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Type of Waste <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="typeOfWaste"
                    value={formData.typeOfWaste}
                    onChange={handleInputChange}
                    className={inputClasses}
                  >
                    <option value="">Select Waste Type</option>
                    <option value="PETE Bottles">PETE Bottles</option>
                    <option value="Containers/Hard Plastics">Containers / Hard Plastics</option>
                    <option value="Carry Bags/Films">Carry Bags / Films</option>
                    <option value="Mixed Household">Mixed Household Plastics</option>
                    <option value="Industrial/Commercial">Commercial / Bulk Plastics</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Approx. Weight <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="approxQuantity"
                    value={formData.approxQuantity}
                    onChange={handleInputChange}
                    className={inputClasses}
                  >
                    <option value="">Select Est. Weight</option>
                    <option value="Under 5 kg">Under 5 kg</option>
                    <option value="5 - 20 kg">5 - 20 kg</option>
                    <option value="20 - 50 kg">20 - 50 kg</option>
                    <option value="Above 50 kg">Above 50 kg</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Preferred Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="preferredDate"
                    min={today}
                    value={formData.preferredDate}
                    onChange={handleInputChange}
                    className={inputClasses}
                  />
                </div>
                <div className="relative">
                  <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                    Preferred Time <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="preferredTime"
                    value={formData.preferredTime}
                    onChange={handleInputChange}
                    className={inputClasses}
                  >
                    <option value="">Select Time Slot</option>
                    <option value="9AM - 12PM">Morning (9AM - 12PM)</option>
                    <option value="12PM - 3PM">Noon (12PM - 3PM)</option>
                    <option value="3PM - 6PM">Evening (3PM - 6PM)</option>
                  </select>
                </div>
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-[10px] font-bold text-[#084E2A] uppercase mb-1.5">
                  Upload Plastic Image (Optional)
                </label>
                <div className="relative flex items-center justify-center w-full h-24 border-2 border-dashed border-[#D8E2DA] bg-white rounded-lg hover:border-[#0B6B37] cursor-pointer transition-colors duration-200 p-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center text-center">
                    <Upload className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {selectedFile ? selectedFile.name : "Click to upload / take a photo"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-xl bg-[#FFC629] text-[#123D27] font-sans font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#ffd14d] active:scale-[0.98] transition-all shadow-md hover:shadow-lg duration-200 mt-6 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Truck className="w-5 h-5 flex-shrink-0" />
                <span>{isSubmitting ? "Submitting..." : "Confirm Pickup Booking"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

        {/* How It Works Section */}
        <div className="mt-20">
          <div className="text-center">
            <span className="eyebrow">PROCESS</span>
            <h2 className="section-title mt-2">HOW COLLECTION WORKS</h2>
          </div>
          <WasteCollectionTimeline />
        </div>

        {/* FAQ SECTION */}
        <div className="mt-20 max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="eyebrow">ANSWERS</span>
            <h2 className="section-title mt-2">PICKUP FAQS</h2>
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
              Need Clean Cooking Energy for Your Kitchen?
            </h3>
            <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
              We convert the collected plastic waste into clean, affordable, high-efficiency EcoFuel
              cooking cylinders.
            </p>
          </div>
          <div className="z-10 shrink-0">
            <Link
              to="/ecofuel-cylinders"
              className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
            >
              <ShieldCheck className="h-4.5 w-4.5" /> Book EcoFuel Cylinder
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
