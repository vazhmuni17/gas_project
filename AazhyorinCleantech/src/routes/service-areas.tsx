import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Phone,
  Mail,
  Clock,
  ArrowRight,
} from "lucide-react";
import { SafeImage } from "@/components/site/SafeImage";

export const Route = createFileRoute("/service-areas")({
  head: () => ({
    meta: [
      { title: "Service Areas — Aazhyorin Cleantech" },
      {
        name: "description",
        content:
          "Search active EcoFuel and plastic waste collection service cities. Coimbatore, Chennai, Bangalore and Kochi coverage.",
      },
    ],
  }),
  component: ServiceAreasPage,
});

interface Location {
  city: string;
  state: string;
  status: "Active" | "Coming Soon";
  hubs: number;
  pincodes: string[];
  services: string[];
}

const API_BASE_URL = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE_URL) || 'http://localhost:8082/api/v1';

function ServiceAreasPage() {
  const [search, setSearch] = useState("");
  const [selectedState, setSelectedState] = useState("All");
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/service-areas`)
      .then((res) => res.json())
      .then((json) => {
        const rawData = json?.data !== undefined ? json.data : json;
        if (Array.isArray(rawData)) {
          const parsed: Location[] = rawData.map((item: any) => {
            let pins: string[] = [];
            if (Array.isArray(item.pincodesCovered)) {
              pins = item.pincodesCovered;
            } else if (typeof item.pincodesCovered === "string" && item.pincodesCovered.trim()) {
              pins = item.pincodesCovered.split(",").map((s: string) => s.trim()).filter(Boolean);
            } else if (item.pincode) {
              pins = [item.pincode];
            } else if (Array.isArray(item.pincodes)) {
              pins = item.pincodes;
            }

            let srvs: string[] = [];
            if (Array.isArray(item.servicesOffered)) {
              srvs = item.servicesOffered;
            } else if (typeof item.servicesOffered === "string" && item.servicesOffered.trim()) {
              srvs = item.servicesOffered.split(",").map((s: string) => s.trim()).filter(Boolean);
            } else if (Array.isArray(item.services)) {
              srvs = item.services;
            }

            if (srvs.length === 0) {
              srvs = ["EcoFuel Delivery", "Doorstep Plastic Waste Pickup"];
            }

            const rawStatus = (item.status || "Active").toLowerCase();
            const status: "Active" | "Coming Soon" =
              rawStatus === "active" ? "Active" : "Coming Soon";

            const cityName = item.name 
              ? (item.city && item.city.toLowerCase() !== item.name.toLowerCase() ? `${item.name} (${item.city})` : item.name)
              : (item.city || "Unknown Area");

            return {
              city: cityName,
              state: item.state || "Tamil Nadu",
              status,
              hubs: item.hubs ?? (status === "Active" ? 5 : 0),
              pincodes: pins.length > 0 ? pins : [item.pincode || "600001"],
              services: srvs,
            };
          });
          setLocations(parsed);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch service areas:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const availableStates = Array.from(new Set(locations.map((l) => l.state).filter(Boolean)));

  const filteredLocations = locations.filter((loc) => {
    const matchesSearch =
      loc.city.toLowerCase().includes(search.toLowerCase()) ||
      loc.state.toLowerCase().includes(search.toLowerCase()) ||
      loc.pincodes.some((pin) => pin.includes(search));
    const matchesState = selectedState === "All" || loc.state.toLowerCase() === selectedState.toLowerCase();
    return matchesSearch && matchesState;
  });

  const inputClasses =
    "w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 pl-10 text-xs text-[#222222] placeholder-[#222222]/40 outline-none transition focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none";

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Hero Banner — Partner Model Layout */}
      <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]">
        {/* Desktop Right Side Image */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
          <SafeImage
            src="/images/hero/hero-contact.png"
            alt="Active Service Areas and Logistics Network"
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
                <span className="text-[#198A32]">📍</span>
                <span>GROWING NETWORK • DOORSTEP DELIVERY</span>
              </div>

              {/* Headline */}
              <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[72px] mb-5">
                <span className="text-[#198A32] block">OUR ACTIVE</span>
                <span className="text-[#0B4F2E] block">SERVICE AREAS</span>
              </h1>

              {/* Description */}
              <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-8">
                We are expanding our clean energy footprint across major South Indian cities. Check if EcoFuel deliveries and waste pickups are active in your area.
              </p>

              {/* Four Feature Items */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-8 border-b border-transparent">
                {[
                  { icon: <MapPin className="w-8 h-8 text-[#198A32]" />, title: "Hyperlocal Hubs", desc: "Fast Dispatch" },
                  { icon: <CheckCircle2 className="w-8 h-8 text-[#198A32]" />, title: "Tamil Nadu", desc: "Active Hub Coverage" },
                  { icon: <Clock className="w-8 h-8 text-[#198A32]" />, title: "Same-Day", desc: "Doorstep Delivery" },
                  { icon: <Phone className="w-8 h-8 text-[#198A32]" />, title: "24/7 Helpline", desc: "Instant Assistance" },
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
                  href="#search-area"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('search-area')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px] shadow-sm"
                >
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span>CHECK MY LOCATION</span>
                </a>
              </div>
            </div>

            {/* Mobile/Tablet Image Layout */}
            <div className="lg:hidden w-full min-h-[280px] relative mt-2 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden mb-6">
              <SafeImage
                src="/images/hero/hero-contact.png"
                alt="Logistics network"
                className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
                fallbackHeight="min-h-[280px]"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Cities Section */}
      <div id="search-area" className="container-page mt-14 scroll-mt-24">
        {/* Search Console */}
        <div className="bg-[#EEF8EE]/60 border border-[#D8E2DA] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between mb-10 max-w-4xl mx-auto">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by city or enter 6-digit Pincode..."
              className={inputClasses}
            />
          </div>
          <div className="relative w-full md:w-56">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#D8E2DA] bg-white px-3.5 text-xs text-[#222222] outline-none focus:border-[#0B6B37] focus:ring-2 focus:ring-[#0B6B37]/15 appearance-none"
            >
              <option value="All">All States</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#084E2A]/70">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        {filteredLocations.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLocations.map((loc) => (
              <div
                key={loc.city}
                className="rounded-2xl border border-border bg-white p-6 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-extrabold text-base text-[color:var(--primary-dark)] uppercase">
                      {loc.city}
                    </h3>
                    <span
                      className={`text-[9px] font-display font-extrabold tracking-wider uppercase py-0.5 px-2 rounded-full ${
                        loc.status === "Active"
                          ? "bg-green-100 text-green-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {loc.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground font-semibold uppercase mt-0.5">
                    {loc.state}
                  </div>

                  <div className="border-t border-border/40 mt-4 pt-4 space-y-3">
                    {loc.status === "Active" && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="h-4 w-4 text-[color:var(--primary)] shrink-0" />
                        <span>{loc.hubs} Local Operations Hubs</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-display font-bold uppercase text-[color:var(--primary-dark)] tracking-wider">
                        Services Offered:
                      </div>
                      <ul className="space-y-1">
                        {loc.services.map((s) => (
                          <li
                            key={s}
                            className="flex items-center gap-1.5 text-xs text-muted-foreground"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[color:var(--primary)] shrink-0" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-display font-bold uppercase text-[color:var(--primary-dark)] tracking-wider">
                        Active Pincodes:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {loc.pincodes.map((pin) => (
                          <span
                            key={pin}
                            className="text-[9px] font-mono bg-slate-100 text-slate-700 py-0.5 px-1.5 rounded"
                          >
                            {pin}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border/40">
                  {loc.status === "Active" ? (
                    <Link
                      to="/book-pickup"
                      className="w-full h-10 rounded-lg bg-[color:var(--primary-dark)] text-white text-xs font-sans font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[color:var(--primary)] transition-all duration-200"
                    >
                      <span>Order Pickups & Refills</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link
                      to="/contact"
                      className="w-full h-10 rounded-lg border border-border text-muted-foreground text-xs font-sans font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-all duration-200"
                    >
                      <span>Request Priority Launch</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center max-w-lg mx-auto">
            <MapPin className="h-10 w-10 text-muted-foreground/40 mx-auto" />
            <h3 className="font-display font-bold text-sm text-[color:var(--primary-dark)] mt-3">
              NO RESULTS FOUND
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              We couldn't find any service area matching your search. Please check the spelling or
              try filtering by state.
            </p>
          </div>
        )}

        {/* Coverage Information Grid */}
        <div className="mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="eyebrow">INFO</span>
            <h2 className="section-title mt-2">COVERAGE & EXPANSION</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 text-center">
            {[
              {
                icon: Clock,
                title: "Guaranteed Turnaround",
                desc: "Refills are delivered within 24 hours of booking in all active city postal zones. Express same-day service is available in select areas.",
              },
              {
                icon: MapPin,
                title: "Bulk Hub Network",
                desc: "We operate local sorting and logistics hubs near major residential centers to reduce emissions and guarantee delivery reliability.",
              },
              {
                icon: CheckCircle2,
                title: "Expanding Footprint",
                desc: "We target adding 10 new municipal hubs in Tamil Nadu and Karnataka over the next fiscal year. Your request can prioritize your city!",
              },
            ].map((f, i) => (
              <div
                key={i}
                className="rounded-xl border border-border p-6 hover:shadow-md transition bg-white"
              >
                <div className="mx-auto h-12 w-12 rounded-full bg-[color:var(--sage)]/50 grid place-items-center mb-4">
                  <f.icon className="h-5.5 w-5.5 text-[color:var(--primary-dark)]" />
                </div>
                <h4 className="font-display font-extrabold text-sm text-[color:var(--primary-dark)] uppercase">
                  {f.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact CTA Section */}
        <section className="mt-20 rounded-2xl bg-[color:var(--primary-dark)] text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5 mix-blend-overlay"
            style={{ backgroundImage: `url(/images/hero/home-banner.webp)` }}
          />
          <div className="z-10 text-left">
            <h3 className="font-display font-extrabold text-white text-lg md:text-2xl uppercase tracking-wide">
              Don't See Your Pincode listed?
            </h3>
            <p className="text-white/70 text-xs md:text-sm mt-2 max-w-xl">
              Tell us where you are. We actively plan our routes and local hubs based on customer
              demand in new suburbs.
            </p>
          </div>
          <div className="z-10 shrink-0 flex gap-3 flex-wrap">
            <a
              href="tel:+919876543210"
              className="btn-primary btn-primary-hover bg-[#FFC629] text-[#123D27] flex items-center gap-2"
            >
              <Phone className="h-4.5 w-4.5" /> Call Logistics
            </a>
            <Link
              to="/contact"
              className="btn-outline border-white text-white hover:bg-white hover:text-[color:var(--primary-dark)] flex items-center gap-2"
            >
              <Mail className="h-4.5 w-4.5" /> Request Expansion
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
