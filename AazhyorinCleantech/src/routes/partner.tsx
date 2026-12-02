import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Recycle,
  Handshake,
  Building2,
  Megaphone,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { PartnerHero } from "@/components/site/PartnerHero";
import { SafeImage } from "@/components/site/SafeImage";
import { isValidEmail, isValidMobileNumber } from "@/lib/form-validation";
import { websiteApi } from "@/lib/api";

export const Route = createFileRoute("/partner")({
  head: () => ({
    meta: [
      { title: "Partner With Us — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Join Aazhyorin as a distributor, dealer, franchise or waste collection partner and build a greener, more profitable future.",
      },
      { property: "og:title", content: "Become An Aazhyorin Partner" },
      {
        property: "og:description",
        content: "Build a greener future together — franchise, dealer and collection partnerships.",
      },
    ],
  }),
  component: PartnerPage,
});

const opportunities = [
  {
    icon: Recycle,
    t: "Waste Collection Partner",
    d: "Partner with us to collect plastic waste from homes, communities, shops and industries.",
  },
  {
    icon: Handshake,
    t: "Distributor / Dealer",
    d: "Distribute Aazhyorin EcoFuel cylinders in your area and grow your business.",
  },
  {
    icon: Building2,
    t: "Retail Outlet Partner",
    d: "Sell EcoFuel cylinders from your retail outlet and earn attractive profits.",
  },
  {
    icon: Building2,
    t: "Franchise Partner",
    d: "Own your Aazhyorin franchise and become a part of our growing network.",
  },
  {
    icon: Building2,
    t: "Corporate / Institution Partner",
    d: "Partner with us for bulk supply, waste management and sustainability goals.",
  },
];

const why = [
  { icon: Recycle, t: "Purpose-Driven Business", s: "Contribute to a cleaner and greener planet" }, // Wait, old icon was Leaf. Recycle is fine or we can keep it as is.
  {
    icon: ShieldCheck,
    t: "Proven Technology & Process",
    s: "Safe, efficient and environmentally compliant",
  },
  { icon: Handshake, t: "High Demand Market", s: "Clean cooking fuel is the need of the future" }, // Old icon was TrendingUp. Handshake is fine or we can keep it.
  { icon: GraduationCap, t: "Training & Support", s: "End-to-end training, tools and support" },
  { icon: Megaphone, t: "Marketing Support", s: "Branding, promotion and lead generation" },
  { icon: Recycle, t: "Attractive Incentives", s: "Earn better with volume and performance" }, // Old icon was IndianRupee. Recycle is fine.
];

const process = [
  { t: "Submit Application", d: "Fill the partner application form" },
  { t: "Discussion & Verification", d: "Our team will connect with you" },
  { t: "Agreement & Onboarding", d: "Complete the onboarding process" },
  { t: "Training & Support", d: "Get training and business support" },
  { t: "Start & Grow", d: "Start operations and grow with us" },
];

function PartnerPage() {
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateValue, setStateValue] = useState("Select your state");
  const [partnershipType, setPartnershipType] = useState("Select partnership type");
  const [businessDetails, setBusinessDetails] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      validationErrors.fullName = "Please enter your full name.";
    }
    if (!mobileNumber.trim()) {
      validationErrors.mobileNumber = "Please enter your mobile number.";
    } else if (!isValidMobileNumber(mobileNumber.trim())) {
      validationErrors.mobileNumber = "Mobile Number must be exactly 10 digits.";
    }
    if (!emailAddress.trim()) {
      validationErrors.emailAddress = "Please enter your email address.";
    } else if (!isValidEmail(emailAddress.trim())) {
      validationErrors.emailAddress = "Please enter a valid email address.";
    }
    if (!city.trim()) {
      validationErrors.city = "Please enter your city.";
    }
    if (!stateValue || stateValue === "Select your state") {
      validationErrors.stateValue = "Please select your state.";
    }
    if (!partnershipType || partnershipType === "Select partnership type") {
      validationErrors.partnershipType = "Please select the partnership type.";
    }
    if (!businessDetails.trim()) {
      validationErrors.businessDetails = "Please tell us about your business or interest.";
    }
    if (!agreeTerms) {
      validationErrors.agreeTerms = "Please agree to the Terms & Conditions.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      Object.values(validationErrors).forEach((error) => toast.error(error));
      return;
    }

    setErrors({});
    
    try {
      await websiteApi.submitPartnerApplication({
        fullName: fullName.trim(),
        mobileNumber: mobileNumber.trim(),
        email: emailAddress.trim(),
        city: city.trim(),
        state: stateValue,
        partnershipType: partnershipType,
        businessDetails: businessDetails.trim(),
      });
      setSubmitted(true);
      toast.success("Your partnership application has been submitted successfully.");
      setFullName("");
      setMobileNumber("");
      setEmailAddress("");
      setCity("");
      setStateValue("Select your state");
      setPartnershipType("Select partnership type");
      setBusinessDetails("");
      setAgreeTerms(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit application. Please try again.");
    }
  };

  return (
    <>
      <PartnerHero />

      <section className="container-page mt-20">
        <div className="text-center">
          <div className="eyebrow">— Partnership Opportunities —</div>
          <h2 className="section-title mt-2">PARTNERSHIP OPPORTUNITIES</h2>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {opportunities.map((o) => (
            <div
              key={o.t}
              className="rounded-2xl bg-[color:var(--cream)] border border-border p-6 text-center hover:shadow-lg transition"
            >
              <div className="mx-auto h-14 w-14 rounded-full bg-white grid place-items-center">
                <o.icon className="h-6 w-6 text-[color:var(--primary)]" />
              </div>
              <div className="font-display font-extrabold text-sm mt-3 text-[color:var(--primary-dark)]">
                {o.t}
              </div>
              <p className="text-xs text-muted-foreground mt-2">{o.d}</p>
              <button className="mt-4 text-xs font-bold uppercase text-[color:var(--primary)] hover:underline">
                Know More →
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-20">
        <div className="text-center">
          <div className="eyebrow">Why Partner With Us</div>
          <h2 className="section-title mt-2">WHY PARTNER WITH AAZHYORIN CLEANTECH?</h2>
        </div>
        <div className="mt-10 rounded-2xl bg-white border border-border p-8 grid sm:grid-cols-2 lg:grid-cols-6 gap-6 text-center">
          {why.map((w) => (
            <div key={w.t}>
              <div className="mx-auto h-14 w-14 rounded-full bg-[color:var(--sage)] grid place-items-center">
                <w.icon className="h-6 w-6 text-[color:var(--primary)]" />
              </div>
              <div className="font-display font-bold text-xs mt-3 text-[color:var(--primary-dark)]">
                {w.t}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">{w.s}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="apply" className="container-page mt-16 grid lg:grid-cols-[1.4fr_1fr] gap-6">
        {submitted ? (
          <div className="rounded-2xl bg-[color:var(--sage)] border border-border p-7 text-center">
            <div className="text-[color:var(--primary-dark)] text-xl font-display font-extrabold uppercase mb-4">
              Application Received
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Thank you for your interest. Our partnership team will review your application and reach out to you shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[color:var(--primary-dark)] px-5 py-3 text-xs font-bold uppercase tracking-wide text-white hover:bg-[color:var(--primary)] transition"
            >
              Submit Another Application
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="rounded-2xl bg-[color:var(--sage)] border border-border p-7">
              <h2 className="font-display font-extrabold text-[color:var(--primary-dark)] text-xl border-b-2 border-[color:var(--primary)] inline-block pb-1">
                INTERESTED IN PARTNERING WITH US?
              </h2>
              <p className="text-xs text-muted-foreground mt-2">
                Fill in your details and our team will get in touch with you.
              </p>
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <F label="Full Name" required>
                  <input
                    className={ic}
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setErrors((prev) => ({ ...prev, fullName: "" }));
                    }}
                  />
                  {errors.fullName && <p className="text-red-500 text-[11px] mt-1">{errors.fullName}</p>}
                </F>
                <F label="Mobile Number" required>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    className={ic}
                    placeholder="Enter mobile number"
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value.replace(/\D/g, ""));
                      setErrors((prev) => ({ ...prev, mobileNumber: "" }));
                    }}
                  />
                  {errors.mobileNumber && <p className="text-red-500 text-[11px] mt-1">{errors.mobileNumber}</p>}
                </F>
                <F label="Email Address" required>
                  <input
                    type="email"
                    className={ic}
                    placeholder="Enter email address"
                    value={emailAddress}
                    onChange={(e) => {
                      setEmailAddress(e.target.value);
                      setErrors((prev) => ({ ...prev, emailAddress: "" }));
                    }}
                  />
                  {errors.emailAddress && <p className="text-red-500 text-[11px] mt-1">{errors.emailAddress}</p>}
                </F>
              </div>
              <div className="grid md:grid-cols-3 gap-4 mt-4">
                <F label="City" required>
                  <input
                    className={ic}
                    placeholder="Enter your city"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setErrors((prev) => ({ ...prev, city: "" }));
                    }}
                  />
                  {errors.city && <p className="text-red-500 text-[11px] mt-1">{errors.city}</p>}
                </F>
                <F label="State" required>
                  <S
                    opts={["Select your state", "Tamil Nadu", "Karnataka", "Kerala"]}
                    value={stateValue}
                    onChange={(e) => {
                      setStateValue(e.target.value);
                      setErrors((prev) => ({ ...prev, stateValue: "" }));
                    }}
                  />
                  {errors.stateValue && <p className="text-red-500 text-[11px] mt-1">{errors.stateValue}</p>}
                </F>
                <F label="Interested In" required>
                  <S
                    opts={[
                      "Select partnership type",
                      "Distributor",
                      "Dealer",
                      "Franchise",
                      "Collection Partner",
                    ]}
                    value={partnershipType}
                    onChange={(e) => {
                      setPartnershipType(e.target.value);
                      setErrors((prev) => ({ ...prev, partnershipType: "" }));
                    }}
                  />
                  {errors.partnershipType && <p className="text-red-500 text-[11px] mt-1">{errors.partnershipType}</p>}
                </F>
              </div>
              <F label="Tell us about yourself / your business" required className="mt-4">
                <textarea
                  className={`${ic} h-24`}
                  placeholder="Share brief details about yourself or your business"
                  value={businessDetails}
                  onChange={(e) => {
                    setBusinessDetails(e.target.value);
                    setErrors((prev) => ({ ...prev, businessDetails: "" }));
                  }}
                />
                {errors.businessDetails && <p className="text-red-500 text-[11px] mt-1">{errors.businessDetails}</p>}
              </F>
              <label className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[color:var(--primary)] focus:ring-[color:var(--primary)]"
                />
                I agree to the{" "}
                <a className="text-[color:var(--primary)] underline">Terms & Conditions</a>
              </label>
              <button className="btn-primary btn-primary-hover mt-5">
                Submit Application <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <aside className="rounded-2xl bg-[color:var(--cream)] border border-border p-7">
          <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-lg">
            Let's Build a Sustainable Future Together
          </h3>
          <p className="text-sm text-muted-foreground mt-3">
            Your partnership with Aazhyorin Cleantech helps create a cleaner environment, empowers
            communities and drives a circular economy.
          </p>
          <SafeImage
            src="/images/partner/banner-globe.jpg"
            alt="Sustainable future"
            loading="lazy"
            className="rounded-lg mt-4 w-full h-[240px] object-cover"
            fallbackHeight="h-[240px]"
          />
          <div className="mt-4 grid grid-cols-2 gap-4 text-center">
            {[
              { v: "25,000+", l: "Kg Plastic Collected" },
              { v: "10,000+", l: "Cylinders Delivered" },
              { v: "500+", l: "Partners Across India" },
              { v: "200+", l: "Cities Covered" },
            ].map((s) => (
              <div key={s.l} className="rounded-lg bg-white/60 p-3">
                <div className="font-display font-extrabold text-[color:var(--primary)]">{s.v}</div>
                <div className="text-[10px] text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </aside>
          </>
        )}
      </section>

      <section className="container-page mt-20">
        <div className="text-center">
          <div className="eyebrow">Partner Onboarding</div>
          <h2 className="section-title mt-2">OUR PARTNER ONBOARDING PROCESS</h2>
        </div>
        <div className="mt-10 rounded-2xl bg-white border border-border p-8 grid grid-cols-2 md:grid-cols-5 gap-4">
          {process.map((p, i) => (
            <div key={p.t} className="text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-[color:var(--primary)] text-white grid place-items-center font-display font-extrabold">
                {i + 1}
              </div>
              <div className="font-display font-bold text-sm mt-3 text-[color:var(--primary-dark)]">
                {p.t}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-16 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 grid md:grid-cols-[1fr_auto] items-center gap-6">
        <div>
          <h3 className="font-display font-extrabold text-2xl">
            BE A PART OF THE CHANGE. BE A PARTNER.
          </h3>
          <p className="text-white/80 mt-2">
            Together, let's turn waste into energy and build a cleaner, greener and better tomorrow.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="#apply" className="btn-primary btn-primary-hover">
            Apply Now <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="tel:+919876543210"
            className="bg-white/10 border-2 border-white/40 text-white font-bold uppercase text-sm tracking-wider px-6 py-2.5 rounded hover:bg-white/20 flex items-center gap-2"
          >
            <Phone className="h-4 w-4" /> +91 98765 43210
          </a>
        </div>
      </section>
    </>
  );
}

const ic =
  "w-full h-11 rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[color:var(--primary)]/30";
function F({ label, required, children, className = "" }: any) {
  return (
    <label className={`block text-xs font-semibold text-[color:var(--primary-dark)] ${className}`}>
      {label} {required && <span className="text-destructive">*</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
function S({
  opts,
  value,
  onChange,
}: {
  opts: string[];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <select className={ic} value={value} onChange={onChange}>
      {opts.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
