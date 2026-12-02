import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shield, ChevronRight, ArrowRight, Mail, Phone, MapPin } from "lucide-react";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Privacy Policy for Aazhyorin Cleantech. Learn how we collect, store, protect and handle your personal data.",
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const sections = [
    { id: "intro", label: "1. Introduction" },
    { id: "collect", label: "2. Information We Collect" },
    { id: "use", label: "3. How We Use Information" },
    { id: "cookies", label: "4. Cookies & Tracking" },
    { id: "sharing", label: "5. Data Sharing" },
    { id: "security", label: "6. Data Security" },
    { id: "retention", label: "7. Data Retention" },
    { id: "rights", label: "8. Your Rights" },
    { id: "thirdparty", label: "9. Third-Party Services" },
    { id: "children", label: "10. Children's Privacy" },
    { id: "changes", label: "11. Policy Changes" },
    { id: "contact", label: "12. Contact Information" },
  ];

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[color:var(--sage)] to-background py-10 md:py-12 border-b border-border/40">
        <div className="container-page">
          {/* Breadcrumb */}
          <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#0B6B37]/80 mb-2">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#084E2A]">Privacy Policy</span>
          </div>
          <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl md:text-4xl uppercase">
            Privacy Policy
          </h1>
          <p className="mt-2 text-muted-foreground text-xs font-semibold uppercase tracking-wider">
            Last Updated: July 11, 2026
          </p>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="container-page mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-10 items-start">
          {/* Sidebar Section Navigation - Desktop only */}
          <aside className="hidden lg:block sticky top-24 border border-border rounded-xl p-5 bg-slate-50/50 shadow-sm">
            <h3 className="text-[10px] font-display font-extrabold text-[#0B6B37] uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-border/60 pb-2">
              <Shield className="h-4 w-4" /> Policy Sections
            </h3>
            <nav className="flex flex-col gap-2">
              {sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="text-xs font-medium text-muted-foreground hover:text-[color:var(--primary)] transition-colors py-1 flex items-center justify-between group"
                >
                  <span>{sec.label}</span>
                  <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
            </nav>
          </aside>

          {/* Legal Text Body */}
          <article className="prose max-w-none text-xs md:text-sm text-[#222222]/80 leading-relaxed font-sans space-y-8">
            <section id="intro" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                1. Introduction
              </h2>
              <p>
                Aazhyorin Cleantech Private Limited ("we", "us", "our") values your trust and is
                committed to protecting your personal information. This Privacy Policy details how
                we collect, store, protect, process, and handle your personal data when you visit
                our website, use our EcoFuel cylinder booking systems, request doorstep plastic
                waste collection services, or partner with us.
              </p>
              <p>
                By using our services, you consent to the data practices described in this policy.
                If you do not agree with any terms of this policy, please do not access or use our
                services.
              </p>
            </section>

            <section id="collect" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                2. Information We Collect
              </h2>
              <p>
                We collect personal information directly from you when you interact with our
                website. This includes:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 mt-2">
                <li>
                  <strong>Identity Information:</strong> Name, contact details, organization name
                  (for franchise/collection partnerships).
                </li>
                <li>
                  <strong>Contact Information:</strong> Phone number, email address, physical
                  delivery/pickup address, state, and pincode.
                </li>
                <li>
                  <strong>Service Details:</strong> Types of plastic waste, approximate weights,
                  pickup schedules, EcoFuel cylinder sizes, booking volumes, and uploaded images of
                  plastic waste.
                </li>
                <li>
                  <strong>Technical Information:</strong> IP address, browser type, operating
                  system, and analytical logs regarding page loading speeds.
                </li>
              </ul>
            </section>

            <section id="use" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                3. How We Use Your Information
              </h2>
              <p>
                We use the information we collect to fulfill service promises, improve safety
                standards, and expand operations:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 mt-2">
                <li>
                  To coordinate and schedule doorstep plastic waste collections and process
                  bookings.
                </li>
                <li>To deliver EcoFuel cylinders to residential or commercial kitchens safely.</li>
                <li>
                  To verify, compute, and credit discount/reward points under our referral program.
                </li>
                <li>
                  To optimize website content, routing schedules, and local logistics hub
                  expansions.
                </li>
                <li>To communicate transactional alerts, safety reminders, and policy updates.</li>
              </ul>
            </section>

            <section id="cookies" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                4. Cookies & Tracking Technologies
              </h2>
              <p>
                We use cookies and similar browser tracking technologies to store your preferences,
                facilitate seamless navigation, and gather website analytics. You can learn more
                about how we utilize cookies and how to manage your preferences in our dedicated{" "}
                <Link
                  to="/cookie-policy"
                  className="text-[color:var(--primary)] hover:underline font-bold"
                >
                  Cookie Policy
                </Link>
                .
              </p>
            </section>

            <section id="sharing" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                5. Data Sharing
              </h2>
              <p>
                We do not sell, rent, or trade your personal information. We share data only in the
                following specific circumstances:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 mt-2">
                <li>
                  <strong>Service Providers:</strong> With logistics executives, delivery partners,
                  and IT hosting vendors who help perform services.
                </li>
                <li>
                  <strong>Corporate Partners:</strong> Shared on a need-to-know basis with franchise
                  and collection partners to fulfill doorstep pickup in your local municipality.
                </li>
                <li>
                  <strong>Legal Requirements:</strong> To comply with valid legal processes,
                  government audits, or applicable environmental and safety regulations in India.
                </li>
              </ul>
            </section>

            <section id="security" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                6. Data Security
              </h2>
              <p>
                We maintain appropriate technical and administrative safeguards to prevent
                unauthorized access, alteration, disclosure, or destruction of your personal data.
                All communication is encrypted using secure connection protocols, and access to
                customer databases is strictly restricted to authorized employees.
              </p>
            </section>

            <section id="retention" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                7. Data Retention
              </h2>
              <p>
                We retain your personal information only for as long as is necessary to provide
                services, resolve disputes, comply with environmental audit logs, and satisfy legal
                records retention obligations under Indian law.
              </p>
            </section>

            <section id="rights" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                8. Your Rights
              </h2>
              <p>
                Depending on your location and regional data protection laws, you possess the right
                to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 mt-2">
                <li>Access or request a copy of the personal data we hold about you.</li>
                <li>
                  Request rectification of incorrect or incomplete personal information (such as
                  delivery address).
                </li>
                <li>
                  Request deletion of your profile details, subject to outstanding safety cylinder
                  retrieval regulations.
                </li>
                <li>Opt-out of non-transactional marketing communications at any time.</li>
              </ul>
            </section>

            <section id="thirdparty" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                9. Third-Party Services
              </h2>
              <p>
                Our services may contain links to external sites (such as WhatsApp chat integrations
                or payment portals). We are not responsible for the privacy practices or contents of
                those external services. We recommend reviewing their policies before sharing
                personal data.
              </p>
            </section>

            <section id="children" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                10. Children's Privacy
              </h2>
              <p>
                Our services are directed to individuals who can form legally binding agreements. We
                do not knowingly collect personal information from individuals under the age of 18
                without parental consent. If we identify that a minor's information has been stored,
                we will delete it promptly.
              </p>
            </section>

            <section id="changes" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                11. Changes to This Privacy Policy
              </h2>
              <p>
                We may revise this Privacy Policy periodically to reflect shifts in our operations,
                regulatory compliance, or clean-energy guidelines. When updates are published, we
                will revise the "Last Updated" date at the top of the policy page.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24 pb-10">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                12. Contact Information
              </h2>
              <p>
                For questions, concerns, or requests regarding this Privacy Policy or your data,
                please contact our data officer:
              </p>
              <div className="mt-4 bg-slate-50 border border-border rounded-xl p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                  <span>
                    Aazhyorin Cleantech Pvt. Ltd., No. 123, Green Avenue, Coimbatore - 641004, India
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                  <a href="mailto:info@aazhyorin.com" className="hover:underline font-semibold">
                    info@aazhyorin.com
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                  <span>+91 98765 43210</span>
                </div>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
