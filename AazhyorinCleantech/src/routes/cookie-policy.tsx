import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Cookie, ChevronRight, ArrowRight, Mail, Phone, MapPin } from "lucide-react";

export const Route = createFileRoute("/cookie-policy")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Cookie Policy for Aazhyorin Cleantech. Learn how we use cookies, tracking technologies, analytics and functional storage.",
      },
    ],
  }),
  component: CookiePolicyPage,
});

function CookiePolicyPage() {
  const sections = [
    { id: "whatare", label: "1. What Are Cookies?" },
    { id: "types", label: "2. Types of Cookies Used" },
    { id: "essential", label: "3. Essential Cookies" },
    { id: "analytics", label: "4. Analytics Cookies" },
    { id: "functional", label: "5. Functional Cookies" },
    { id: "marketing", label: "6. Marketing Cookies" },
    { id: "managing", label: "7. Managing Cookie Preferences" },
    { id: "thirdparty", label: "8. Third-Party Cookies" },
    { id: "updates", label: "9. Policy Updates" },
    { id: "contact", label: "10. Contact Information" },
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
            <span className="text-[#084E2A]">Cookie Policy</span>
          </div>
          <h1 className="font-display font-extrabold text-[color:var(--primary-dark)] leading-tight text-3xl md:text-4xl uppercase">
            Cookie Policy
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
              <Cookie className="h-4 w-4" /> Cookie Content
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
            <section id="whatare" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                1. What Are Cookies?
              </h2>
              <p>
                Cookies are small text files stored on your computer, mobile device, or tablet when
                you visit websites. They are widely used to make websites work more efficiently,
                store user settings, provide safety metrics, and deliver analytic information to the
                site owners.
              </p>
            </section>

            <section id="types" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                2. Types of Cookies Used
              </h2>
              <p>
                We use cookies in our web platform to identify navigation states, secure forms, and
                monitor page load speeds. They are classified into: Essential, Analytics,
                Functional, and Marketing cookies.
              </p>
            </section>

            <section id="essential" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                3. Essential Cookies
              </h2>
              <p>
                These cookies are strictly necessary to provide you with services available through
                our website. They facilitate core platform operations, security forms, session state
                management (e.g. tracking what route you clicked), and ensure the booking forms load
                properly. Without these cookies, the core parts of the website will not function
                correctly.
              </p>
            </section>

            <section id="analytics" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                4. Analytics Cookies
              </h2>
              <p>
                These cookies collect information in aggregate form to help us understand how our
                website is being used, monitor routing performance, check server load speeds, and
                identify any navigation issues or broken links. They do not identify individual
                users.
              </p>
            </section>

            <section id="functional" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                5. Functional Cookies
              </h2>
              <p>
                These cookies enable the website to remember choices you make (such as your
                preferred city or pincode input during booking drafts) and provide enhanced, more
                personal features. These cookies do not track your browsing activity on other
                websites.
              </p>
            </section>

            <section id="marketing" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                6. Marketing Cookies
              </h2>
              <p>
                These cookies are used to track visitor patterns across websites. We do not place
                third-party behavioral ads on our website. However, standard social sharing triggers
                (like sharing your referral code to WhatsApp) may utilize tracking flags to track
                click conversions.
              </p>
            </section>

            <section id="managing" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                7. Managing Cookie Preferences
              </h2>
              <p>
                You can choose to accept, reject, or delete cookies at any time through your web
                browser's settings panel. Please note that blocking or deleting essential cookies
                may affect your experience, and features like the pickup request form or referral
                code copying may not function as intended.
              </p>
            </section>

            <section id="thirdparty" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                8. Third-Party Cookies
              </h2>
              <p>
                Some components (such as maps, security integrations, or fonts) may load resources
                from external domains. These third-party services may place their own tracking
                cookies in your browser. We do not have control over their cookie placement.
              </p>
            </section>

            <section id="updates" className="scroll-mt-24">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                9. Policy Updates
              </h2>
              <p>
                We may revise this Cookie Policy to align with technical modifications, logistical
                hub adjustments, or legal compliance demands. The revised policy will be posted on
                this page with an updated "Last Updated" date.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24 pb-10">
              <h2 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase border-b border-border/40 pb-2 mb-3">
                10. Contact Information
              </h2>
              <p>If you have questions about how we use cookies, please contact us at:</p>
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
