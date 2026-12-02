import { Link, useRouterState } from "@tanstack/react-router";
import {
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  MapPin,
  Phone,
  Mail,
  Globe,
  Headphones,
  MessageCircle,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { Logo } from "./Logo";
import { useState } from "react";

import { SafeImage as FooterImage } from "./SafeImage";

const columns = [
  {
    title: "About Us",
    links: [
      { label: "Our Story", to: "/about" },
      { label: "Customer Reviews", to: "/reviews" },
      { label: "Referral Program", to: "/referral" },
      { label: "Careers", to: "/about" },
    ],
  },
  {
    title: "EcoFuel Cylinders",
    links: [
      { label: "Domestic Cylinders", to: "/ecofuel-cylinders" },
      { label: "Commercial Cylinders", to: "/ecofuel-cylinders" },
      { label: "Pricing Refills", to: "/pricing" },
      { label: "Book a Cylinder", to: "/ecofuel-cylinders" },
      { label: "New Gas Connection", to: "/new-gas-connection" },
    ],
  },
  {
    title: "Plastic Waste Collection",
    links: [
      { label: "Schedule Pickup", to: "/book-pickup" },
      { label: "Service Areas", to: "/service-areas" },
      { label: "What We Accept", to: "/plastic-waste-collection" },
      { label: "Corporate Solutions", to: "/partner" },
    ],
  },
  {
    title: "Partner With Us",
    links: [
      { label: "Become a Distributor", to: "/partner" },
      { label: "Dealer Network", to: "/partner" },
      { label: "Franchise Opportunity", to: "/partner" },
      { label: "Collection Partner", to: "/partner" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQs", to: "/faqs" },
      { label: "Offers & Promotions", to: "/offers" },
      { label: "Contact Us", to: "/contact" },
      { label: "Payment Portal", to: "/payment-portal" },
      { label: "Terms & Conditions", to: "/terms-and-conditions" },
      { label: "Privacy Policy", to: "/privacy-policy" },
      { label: "Cookie Policy", to: "/cookie-policy" },
    ],
  },
] as const;

export function Footer() {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const isPlasticPage = pathname === "/plastic-waste-collection";
  const isCylinderPage = pathname === "/ecofuel-cylinders";

  return (
    <>
      {/* PRE-FOOTER SUPPORT CTA BANNER */}
      {(isPlasticPage || isCylinderPage) && (
        <div className="w-full max-w-[1680px] mx-auto px-4 md:px-6 lg:px-6 mt-20 -mb-10 relative z-10">
          {isPlasticPage ? (
            /* "CLEAN PLASTIC TODAY, BETTER TOMORROW" Banner */
            <div className="rounded-2xl border border-border bg-[#F2F7F4] px-6 py-6 md:py-5 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm overflow-hidden relative">
              {/* Left side: green bag illustration */}
              <div className="flex items-center gap-4 flex-[1.3] w-full z-10 text-left">
                <div className="h-16 w-16 md:h-20 md:w-20 shrink-0 relative overflow-hidden flex items-center justify-center p-1 bg-white/50 rounded-xl border border-border/40 shadow-sm">
                  <FooterImage
                    src="/images/about/recycle-bin.png"
                    alt="Plastic bag"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-[color:var(--primary-dark)] text-lg md:text-xl leading-tight uppercase tracking-wide">
                    Clean Plastic Today,
                    <br />
                    Better Tomorrow
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Your plastic waste can create clean energy for thousands of homes.
                  </p>
                </div>
              </div>

              {/* Middle: Actions */}
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto z-10 flex-1 justify-center">
                {/* Button 1: SCHEDULE A PICKUP (yellow bg, dark green text) */}
                <Link
                  to="/book-pickup"
                  className="inline-flex items-center gap-2 bg-[color:var(--accent)] hover:brightness-[1.03] text-[color:var(--accent-foreground)] px-5 py-2.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-all shadow-sm w-full sm:w-auto justify-center"
                >
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>Schedule a Pickup</span>
                </Link>
                {/* Button 2: KNOW MORE (transparent bg, green border/text) */}
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 bg-transparent hover:bg-[color:var(--primary)]/5 border border-[color:var(--primary)] text-[color:var(--primary-dark)] px-5 py-2.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-colors w-full sm:w-auto justify-center"
                >
                  <span>Know More</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </div>

              {/* Right side: Globe held by hands */}
              <div className="hidden lg:flex items-center justify-center h-20 w-20 shrink-0 relative overflow-hidden z-10 p-1 bg-white/50 rounded-xl border border-border/40 shadow-sm">
                <FooterImage
                  src="/images/about/earth.png"
                  alt="Green globe"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          ) : (
            /* Standard "Need Help?" Banner */
            <div className="rounded-2xl border border-border bg-[#F2F7F4] px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
              {/* Column 1: Headphones */}
              <div className="flex items-center gap-3.5 flex-1 w-full text-left">
                <div className="h-10 w-10 shrink-0 rounded-full bg-white grid place-items-center text-[color:var(--primary)] border border-border shadow-sm">
                  <Headphones className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)]">
                    Need Help?
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Our support team is here for you.
                  </p>
                </div>
              </div>

              {/* Divider line 1 */}
              <div className="hidden md:block h-8 w-[1px] bg-border/60" />

              {/* Column 2: Phone */}
              <div className="flex items-center gap-3.5 flex-1 w-full text-left">
                <div className="h-10 w-10 shrink-0 rounded-full bg-white grid place-items-center text-[color:var(--primary)] border border-border shadow-sm">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)]">
                    +91 98765 43210
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Mon - Sat (9:00 AM - 7:00 PM)
                  </p>
                </div>
              </div>

              {/* Divider line 2 */}
              <div className="hidden md:block h-8 w-[1px] bg-border/60" />

              {/* Column 3: WhatsApp */}
              <div className="flex items-center gap-3.5 flex-1 w-full text-left">
                <div className="h-10 w-10 shrink-0 rounded-full bg-white grid place-items-center text-[color:var(--primary)] border border-border shadow-sm">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)]">
                    Chat on WhatsApp
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Quick support</p>
                </div>
              </div>

              {/* Button: CALL NOW */}
              <a
                href="tel:+919876543210"
                className="inline-flex items-center justify-center bg-[color:var(--primary-dark)] text-white hover:bg-[color:var(--primary)] px-6 py-2.5 rounded-lg font-display text-xs font-bold uppercase tracking-wider transition-colors w-full md:w-auto shadow-sm"
              >
                Call Now
              </a>
            </div>
          )}
        </div>
      )}

      <footer className="bg-[#092210] text-white/80 mt-24 border-t border-white/5 pt-12">
        <div className="container-page py-16">
          <div className="grid gap-8 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 items-start">
            {/* Column 1: Logo & Socials */}
            <div className="col-span-2 sm:col-span-3 md:col-span-4 lg:col-span-1 flex flex-col justify-between h-full lg:border-r border-white/10 lg:pr-6 gap-6">
              <div className="space-y-4">
                <Logo light />
              </div>
              <div className="flex items-center gap-2 pt-2">
                {[Facebook, Instagram, Linkedin, Youtube].map((Icon, i) => {
                  const label = ["Facebook", "Instagram", "LinkedIn", "YouTube"][i];
                  return (
                    <a
                      key={i}
                      href="#"
                      className="h-8 w-8 grid place-items-center rounded-full bg-white/10 hover:bg-[color:var(--accent)] hover:text-[#092210] transition"
                      aria-label={label}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Columns 2-6: Links */}
            {columns.map((col) => (
              <div key={col.title} className="lg:border-r border-white/10 lg:pr-6 h-full">
                <h4 className="text-white font-display font-bold tracking-wider uppercase text-xs mb-4">
                  {col.title}
                </h4>
                <ul className="space-y-2 text-xs leading-normal">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        className="hover:text-[color:var(--accent)] transition-colors"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Column 7: Contact Us */}
            <div>
              <h4 className="text-white font-display font-bold tracking-wider uppercase text-xs mb-4">
                Contact Us
              </h4>
              <ul className="space-y-3 text-xs leading-relaxed">
                <li className="flex gap-2">
                  <MapPin className="h-3.5 w-3.5 mt-0.5 text-[color:var(--accent)] shrink-0" />
                  <span>
                    Aazhyorin Cleantech Pvt. Ltd.
                    <br />
                    No. 123, Green Avenue,
                    <br />
                    Coimbatore - 641004, India
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[color:var(--accent)] shrink-0" />
                  <span>+91 98765 43210</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[color:var(--accent)] shrink-0" />
                  <a href="mailto:info@aazhyorin.com" className="hover:text-[color:var(--accent)]">
                    info@aazhyorin.com
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-[color:var(--accent)] shrink-0" />
                  <a
                    href="http://www.aazhyorin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[color:var(--accent)]"
                  >
                    www.aazhyorin.com
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Copyright at Bottom Centered */}
        <div className="border-t border-white/5 py-5 text-center text-[10px] text-white/50 bg-[#071C0D]">
          <p>© 2024 Aazhyorin Cleantech Pvt. Ltd. All Rights Reserved.</p>
        </div>
      </footer>
    </>
  );
}
