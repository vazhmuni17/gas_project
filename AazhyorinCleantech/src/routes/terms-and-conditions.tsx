import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { FileText, ChevronRight, ArrowRight, Mail, Phone, MapPin } from "lucide-react";

export const Route = createFileRoute("/terms-and-conditions")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Terms of Service for Aazhyorin Cleantech. Customer agreements, cylinder bookings rules, governing law and logistics conditions.",
      },
    ],
  }),
  component: TermsAndConditionsPage,
});

function TermsAndConditionsPage() {
  const sections = [
    { id: "intro", label: "1. Introduction" },
    { id: "acceptance", label: "2. Acceptance of Terms" },
    { id: "eligibility", label: "3. Eligibility" },
    { id: "services", label: "4. Services Provided" },
    { id: "responsibilities", label: "5. User Responsibilities" },
    { id: "prohibited", label: "6. Prohibited Activities" },
    { id: "payments", label: "7. Payments & Refunds" },
    { id: "ip", label: "8. Intellectual Property" },
    { id: "liability", label: "9. Limitation of Liability" },
    { id: "indemnity", label: "10. Indemnification" },
    { id: "termination", label: "11. Termination" },
    { id: "governing", label: "12. Governing Law" },
    { id: "contact", label: "13. Contact Information" },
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
            <span className="text-[#084E2A]">Terms & Conditions</span>
          </div>
          <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl md:text-4xl uppercase">
            Terms & Conditions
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
              <FileText className="h-4 w-4" /> Terms Content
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
                Welcome to Aazhyorin Cleantech. These Terms & Conditions ("Terms") govern your use
                of our website, the scheduling of doorstep plastic waste pickups, EcoFuel cylinder
                refill bookings, and any associated green energy services provided by Aazhyorin
                Cleantech Private Limited ("Company", "we", "us", "our").
              </p>
            </section>

            <section id="acceptance" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                2. Acceptance of Terms
              </h2>
              <p>
                By accessing this website, booking a cylinder refill, or scheduling a waste
                collection pickup, you agree to comply with and be bound by these Terms, our{" "}
                <Link
                  to="/privacy-policy"
                  className="text-[color:var(--primary)] hover:underline font-bold"
                >
                  Privacy Policy
                </Link>
                , and{" "}
                <Link
                  to="/cookie-policy"
                  className="text-[color:var(--primary)] hover:underline font-bold"
                >
                  Cookie Policy
                </Link>
                . If you do not accept these Terms, you must discontinue your use of our services
                immediately.
              </p>
            </section>

            <section id="eligibility" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                3. Eligibility
              </h2>
              <p>
                You must be at least 18 years of age and competent to enter into a legally binding
                contract under applicable Indian law to book EcoFuel cylinders or schedule dry
                plastic waste doorstep pickups.
              </p>
            </section>

            <section id="services" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                4. Services Provided
              </h2>
              <p>
                We facilitate high-efficiency EcoFuel cylinder delivery bookings and manage
                municipal plastic waste collection networks. While we make every endeavor to
                maintain accurate schedule slots, deliveries and pickups are subject to operational
                factors, weather conditions, local municipal rules, and safety audits at the
                recipient premises.
              </p>
            </section>

            <section id="responsibilities" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                5. User Responsibilities
              </h2>
              <p>When using our booking platforms and physical services, you agree to:</p>
              <ul className="list-disc pl-5 space-y-1.5 mt-2">
                <li>
                  Provide accurate, complete, and current information, including mobile numbers and
                  physical delivery/pickup addresses.
                </li>
                <li>
                  Ensure that all plastic waste provided for doorstep collection is dry, clean, and
                  complies strictly with our accepted waste guidelines (no soiled items or
                  PVC/medical waste).
                </li>
                <li>
                  Comply with standard safety regulations when installing, operating, and storing
                  EcoFuel cooking cylinders in residential or commercial kitchens.
                </li>
              </ul>
            </section>

            <section id="prohibited" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                6. Prohibited Activities
              </h2>
              <p>You are prohibited from:</p>
              <ul className="list-disc pl-5 space-y-1.5 mt-2">
                <li>
                  Attempting to bypass security protocols, inject malicious scripts, or crash
                  website databases.
                </li>
                <li>
                  Falsifying records, uploading fraudulent photos of plastic waste, or using stolen
                  credit/debit instruments.
                </li>
                <li>
                  Tampering with cylinder valves, safety seals, or filling EcoFuel cylinders with
                  third-party unauthorized gases.
                </li>
              </ul>
            </section>

            <section id="payments" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                7. Payments & Refunds
              </h2>
              <p>
                All prices for EcoFuel refills are specified in Indian Rupees (INR) and are
                inclusive of standard local taxes. Refill booking fees are payable upon delivery or
                online.
              </p>
              <p>
                <strong>Cylinder Deposits:</strong> The cylinder deposit is refundable upon
                returning the cylinder in good physical condition, subject to safety inspection
                tests by our tech team. In case of lost, structurally dented, or heavily corroded
                cylinders, we reserve the right to forfeit the deposit to cover replacement costs.
              </p>
            </section>

            <section id="ip" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                8. Intellectual Property
              </h2>
              <p>
                All content, text, designs, brand marks, logos, button assets, custom code,
                graphics, and animations on this website are the intellectual property of Aazhyorin
                Cleantech Private Limited. You may not reproduce, copy, distribute, or modify any
                intellectual property without our express written consent.
              </p>
            </section>

            <section id="liability" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                9. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by applicable Indian laws, Aazhyorin Cleantech shall
                not be liable for any indirect, incidental, special, punitive, or consequential
                damages resulting from your use of the website or the installation and cooking
                operation of EcoFuel cylinders.
              </p>
              <p>
                Our total liability under any service claim is strictly capped at the amount paid by
                you for the specific cylinder refill or pickup transaction in question.
              </p>
            </section>

            <section id="indemnity" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                10. Indemnification
              </h2>
              <p>
                You agree to indemnify, defend, and hold harmless Aazhyorin Cleantech Private
                Limited, its directors, officers, logistics executives, and tech partners from any
                claims, losses, liability, damages, or costs (including legal fees) arising from
                your breach of these Terms, safety rules, or violation of any third-party rights.
              </p>
            </section>

            <section id="termination" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                11. Termination
              </h2>
              <p>
                We reserve the right, without notice and at our sole discretion, to terminate or
                restrict your access to our online portal and delivery services for reasons
                including, but not limited to, breach of safety instructions, non-payment, or unsafe
                storage conditions.
              </p>
            </section>

            <section id="governing" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                12. Governing Law
              </h2>
              <p>
                These Terms shall be governed by, interpreted, and construed in accordance with the
                laws of India. Any disputes arising out of these Terms or use of Aazhyorin Cleantech
                services shall be subject to the exclusive jurisdiction of the competent courts of
                Coimbatore, Tamil Nadu, India.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24 pb-10">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                13. Contact Information
              </h2>
              <p>
                If you have any questions or require clarifications regarding these Terms &
                Conditions, please contact us:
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
