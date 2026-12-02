import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { websiteApi } from "@/lib/api";
import { validateContactFormData } from "@/lib/form-validation";
import {
  Headphones,
  Users,
  ShieldCheck,
  Leaf,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  ArrowRight,
  Truck,
  Send,
} from "lucide-react";
import { CylinderIcon } from "@/components/site/CylinderIcon";
import { SafeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Get in touch with Aazhyorin Cleantech for EcoFuel cylinders, plastic waste pickup, partnerships or general enquiries.",
      },
      { property: "og:title", content: "Contact Aazhyorin Cleantech" },
      {
        property: "og:description",
        content: "Call, email or WhatsApp our team — we'll get back within 24 hours.",
      },
    ],
  }),
  component: ContactPage,
});

const perks = [
  { icon: Headphones, t: "Quick Response", s: "We respond within 24 hours" },
  { icon: Users, t: "Expert Support", s: "Our team is here to assist you" },
  { icon: ShieldCheck, t: "Reliable Service", s: "Quality you can count on" },
  { icon: Leaf, t: "Eco Friendly", s: "Committed to a cleaner planet" },
];

function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateContactFormData({
      fullName,
      emailAddress,
      mobileNumber,
      subject,
      message,
      agreeTerms,
    });

    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await websiteApi.submitSupportTicket({
        customerName: fullName,
        email: emailAddress,
        phone: mobileNumber,
        subject: `Contact Form: ${subject}`,
        description: message,
        category: subject,
        priority: "MEDIUM",
        status: "OPEN",
      });
      toast.success("Your message has been sent successfully! Our team will contact you within 24 hours.");
      setFullName("");
      setEmailAddress("");
      setMobileNumber("");
      setSubject("");
      setMessage("");
      setAgreeTerms(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/hero-contact.png"
            alt="Contact Aazhyorin Cleantech support team"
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
                <span className="text-[#198A32]">📞</span>
                <span>WE ARE HERE TO HELP • GET IN TOUCH</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">CONTACT</span>
                <span className="text-[#0B4F2E] block">OUR TEAM</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                Have questions about our EcoFuel cylinders, doorstep plastic waste collection, or partnership opportunities? Get in touch with our team today!
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {perks.map((feat, idx) => {
                  let borderClasses = "";
                  if (idx === 0) borderClasses = "border-r border-b lg:border-b-0 border-[#D7E1D8] pb-4 lg:pb-0";
                  else if (idx === 1) borderClasses = "border-b lg:border-b-0 lg:border-r border-[#D7E1D8] pb-4 lg:pb-0";
                  else if (idx === 2) borderClasses = "border-r border-[#D7E1D8] pt-4 lg:pt-0";
                  else borderClasses = "border-none pt-4 lg:pt-0";

                  return (
                    <div key={idx} className={`flex flex-col items-center text-center px-2 py-2 ${borderClasses} w-full`}>
                      <div className="h-10 flex items-center justify-center mb-2 text-[#198A32]">
                        <feat.icon className="w-8 h-8" strokeWidth={1.8} />
                      </div>
                      <h3 className="font-condensed font-bold text-xs tracking-wide text-[#07552F] uppercase leading-tight">{feat.t}</h3>
                      <p className="text-[11px] text-[#202020]/75 leading-relaxed mt-1 whitespace-pre-line max-w-[120px]">{feat.s}</p>
                    </div>
                  );
                })}
              </div>

              {/* CTA Button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full">
                <a
                  href="#contact-form"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <Send className="w-4 h-4 flex-shrink-0" />
                  <span>SEND US A MESSAGE</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/hero-contact.png"
                alt="Contact team"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      <section id="contact-form" className="container-page mt-16 grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-border p-7"
        >
          <h2 className="font-display font-extrabold text-[color:var(--primary-dark)] text-xl border-b-2 border-[color:var(--primary)] inline-block pb-1">
            SEND US A MESSAGE
          </h2>
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <F label="Full Name" required>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={ic}
                placeholder="Enter your full name"
              />
            </F>
            <F label="Email Address" required>
              <input
                type="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                className={ic}
                placeholder="Enter your email address"
              />
            </F>
            <F label="Mobile Number" required>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                className={ic}
                placeholder="Enter your mobile number"
              />
            </F>
          </div>
          <F label="Subject" required className="mt-4">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={ic}
            >
              <option value="">Select a subject</option>
              <option value="Cylinder Booking">Cylinder Booking</option>
              <option value="Plastic Waste Pickup">Plastic Waste Pickup</option>
              <option value="Partnership">Partnership</option>
              <option value="General Enquiry">General Enquiry</option>
            </select>
          </F>
          <F label="Message" required className="mt-4">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`${ic} h-32`}
              placeholder="Type your message here..."
            />
          </F>
          <label className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
            />{" "}
            I agree to the{" "}
            <a className="text-[color:var(--primary)] underline">Privacy Policy</a> and{" "}
            <a className="text-[color:var(--primary)] underline">Terms & Conditions</a>
          </label>
          <button type="submit" disabled={submitting} className="btn-primary btn-primary-hover mt-5 ml-auto flex items-center gap-2">
            {submitting ? "Sending..." : "Send Message"} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <aside className="rounded-2xl bg-[color:var(--cream)] border border-border p-7">
          <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-xl border-b-2 border-[color:var(--primary)] inline-block pb-1">
            GET IN TOUCH
          </h3>
          <ul className="mt-6 space-y-5">
            <ContactRow
              icon={Phone}
              title="Call Us"
              primary="+91 98765 43210"
              sub="Mon - Sat: 9:00 AM - 7:00 PM"
            />
            <ContactRow
              icon={Mail}
              title="Email Us"
              primary="info@aazhyorin.com"
              sub="We reply within 24 hours"
            />
            <ContactRow
              icon={MessageCircle}
              title="WhatsApp"
              primary="+91 98765 43210"
              sub="Chat with us on WhatsApp"
            />
            <ContactRow
              icon={MapPin}
              title="Head Office"
              primary="Aazhyorin Cleantech Pvt. Ltd."
              sub="No. 123, Green Avenue, Coimbatore - 641004, Tamil Nadu, India"
            />
          </ul>
        </aside>
      </section>

      <section className="container-page mt-16 grid lg:grid-cols-[380px_1fr] gap-6">
        <div className="rounded-2xl bg-[color:var(--sage)] border border-border p-7">
          <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-lg">
            📍 OUR LOCATIONS
          </h3>
          <ul className="mt-5 space-y-5 text-sm">
            {[
              {
                t: "Head Office",
                d: "No. 123, Green Avenue, Coimbatore - 641004, Tamil Nadu, India",
              },
              {
                t: "Collection & Processing Unit",
                d: "SF No. 456/2B, Industrial Area, Mettupalayam Road, Coimbatore - 641301, India",
              },
              {
                t: "Regional Office - Chennai",
                d: "No. 789, Eco Park, 3rd Floor, OMR Road, Chennai - 600096, Tamil Nadu, India",
              },
            ].map((l) => (
              <li key={l.t} className="flex gap-3">
                <MapPin className="h-5 w-5 text-[color:var(--primary)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-display font-bold text-[color:var(--primary-dark)]">
                    {l.t}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{l.d}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl overflow-hidden border border-border min-h-[380px]">
          <iframe
            title="Aazhyorin location"
            src="https://www.openstreetmap.org/export/embed.html?bbox=76.90%2C10.98%2C77.05%2C11.05&layer=mapnik&marker=11.015%2C76.97"
            className="w-full h-full min-h-[380px]"
          />
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="container-page mt-16 mb-8">
        <div className="relative rounded-2xl bg-gradient-to-r from-[#0C3015] to-[#061E0A] p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-8 border border-white/5 shadow-lg overflow-hidden">
          {/* Background image decoration */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
            style={{ backgroundImage: `url(/images/hero/hero-contact.png)` }}
          />

          {/* Column 1: Hands holding green globe & Tagline */}
          <div className="flex flex-col sm:flex-row items-center gap-5 flex-[1.4] w-full text-center sm:text-left z-10">
            <div className="h-20 w-20 shrink-0 relative overflow-hidden rounded-full bg-white/5 border border-white/10 p-1 flex items-center justify-center shadow-md">
              <SafeImage
                src="/images/about/banner-globe.png"
                alt="Cleaner future"
                className="h-full w-full object-contain rounded-full"
                fallbackHeight="h-full w-full"
                placeholderText="Earth"
              />
            </div>
            <h3 className="font-display font-extrabold text-white text-lg md:text-xl leading-tight uppercase max-w-sm tracking-wide">
              Let's work together for a cleaner, greener future.
            </h3>
          </div>

          {/* Divider line 1 */}
          <div className="hidden lg:block h-12 w-[1px] bg-white/10 shrink-0" />

          {/* Column 2: Book Cylinder */}
          <div className="flex-1 w-full space-y-3 z-10">
            <div>
              <h4 className="text-sm font-semibold text-white leading-tight">
                Book an EcoFuel Cylinder
              </h4>
              <p className="text-[11px] text-white/50 leading-relaxed mt-0.5">
                Clean energy for your home or business.
              </p>
            </div>
            <Link
              to="/ecofuel-cylinders"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors w-full sm:w-auto justify-center"
            >
              <CylinderIcon
                className="h-3.5 w-6 shrink-0 text-[color:var(--accent)]"
                fill="currentColor"
                fillOpacity={0.2}
              />
              <span>Book Now</span>
            </Link>
          </div>

          {/* Divider line 2 */}
          <div className="hidden lg:block h-12 w-[1px] bg-white/10 shrink-0" />

          {/* Column 3: Schedule Pickup */}
          <div className="flex-1 w-full space-y-3 z-10">
            <div>
              <h4 className="text-sm font-semibold text-white leading-tight">
                Schedule Plastic Waste Pickup
              </h4>
              <p className="text-[11px] text-white/50 leading-relaxed mt-0.5">
                We collect plastic waste from your doorstep.
              </p>
            </div>
            <Link
              to="/plastic-waste-collection"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors w-full sm:w-auto justify-center"
            >
              <Truck className="h-4.5 w-4.5 shrink-0 text-[color:var(--accent)]" />
              <span>Schedule Pickup</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function ContactRow({ icon: Icon, title, primary, sub }: any) {
  return (
    <li className="flex gap-4">
      <div className="h-11 w-11 shrink-0 rounded-full bg-white grid place-items-center text-[color:var(--primary)] shadow ring-1 ring-border">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="font-display font-bold text-xs text-[color:var(--primary-dark)] uppercase">
          {title}
        </div>
        <div className="text-sm text-[color:var(--primary)] font-semibold mt-0.5">{primary}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
      </div>
    </li>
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
function S({ opts }: { opts: string[] }) {
  return (
    <select className={ic}>
      {opts.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
