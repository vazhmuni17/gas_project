import React from "react";
import { Calendar, ArrowRight, ShieldCheck, Recycle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { SafeImage } from "./SafeImage";

// Custom House with Recycle Arrow inside for Doorstep Pickup
const HouseRecycleIcon: React.FC = () => (
  <svg
    className="w-11 h-11 text-[#08752F]"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="1.5"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.5L10 15h4l-2-3.5z" />
  </svg>
);

// Custom Energy Recycle Symbol (Circular arrows wrapping a flame/energy icon)
const EnergyRecycleIcon: React.FC = () => (
  <svg
    className="w-11 h-11 text-[#08752F]"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="1.5"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Circular arrows */}
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
    />
    {/* Energy flame in center */}
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 8.5c-.3 1.2-1.5 2-1.5 3s.8 1.5 1.5 1.5 1.5-.5 1.5-1.5-1.2-1.8-1.5-3z"
    />
  </svg>
);

interface FeatureItemProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  borderClasses: string;
}

const HeroFeature: React.FC<FeatureItemProps> = ({ icon, title, desc, borderClasses }) => {
  return (
    <div className={`flex flex-col items-center text-center px-4 py-2 ${borderClasses} w-full`}>
      <div className="h-12 flex items-center justify-center mb-2.5 text-[#08752F]">{icon}</div>
      <h3 className="font-condensed font-bold text-sm tracking-wide text-[#123D27] uppercase leading-tight">
        {title}
      </h3>
      <p className="text-[11px] text-[#202020]/75 leading-relaxed mt-1 whitespace-pre-line max-w-[130px]">
        {desc}
      </p>
    </div>
  );
};

export const PlasticWasteHero: React.FC = () => {
  const features = [
    {
      icon: <HouseRecycleIcon />,
      title: "Doorstep Pickup",
      desc: "Convenient &\nHassle-free",
    },
    {
      icon: <Recycle className="w-11 h-11 text-[#08752F]" strokeWidth={1.5} />,
      title: "Responsible\nDisposal",
      desc: "Environmentally\nResponsible",
    },
    {
      icon: <ShieldCheck className="w-11 h-11 text-[#08752F]" strokeWidth={1.5} />,
      title: "Safe & Hygienic",
      desc: "Trained Staff &\nSafe Handling",
    },
    {
      icon: <EnergyRecycleIcon />,
      title: "Turning Waste\nInto Energy",
      desc: "Creating Clean Fuel\nfor a Sustainable Future",
    },
  ];

  return (
    <section className="w-full bg-white relative overflow-hidden">
      {/* Desktop Right Side Image (Absolute layout to go full-bleed to screen edge) */}
      <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
        <SafeImage
          src="/images/waste/hero-waste.png"
          alt=""
          className="w-full h-full object-cover object-right"
        />
        {/* White-to-transparent overlay to smoothly blend the image into the white left content area */}
        <div className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-white via-white/80 to-transparent pointer-events-none" />
      </div>

      <div className="w-full px-4 md:px-8 lg:px-12 mx-auto max-w-[1680px] relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[47%_53%] gap-0 items-stretch min-h-[580px] lg:min-h-[660px] xl:min-h-[720px]">
          {/* Left Content Area */}
          <div className="flex flex-col justify-center py-10 lg:py-16 pr-0 lg:pr-8 xl:pr-14">
            {/* Eyebrow Label */}
            <div className="flex items-center gap-2 text-[#123D27] font-sans font-bold text-xs uppercase tracking-wider mb-3">
              <svg
                className="w-4 h-4 text-[#08752F] fill-[#08752F]/10 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Clean ecology leaf icon */}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3c-1.2 3-3 5.5-6 7 2.5 1.5 5 2.5 6 5.5 1-3 3.5-4 6-5.5-3-1.5-4.8-4-6-7z"
                  fill="#08752F"
                />
              </svg>
              <span>LET’S CLEAN TODAY FOR A BETTER TOMORROW</span>
            </div>

            {/* Headline */}
            <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[76px] xl:text-[88px] mb-5">
              <span className="text-[#08752F] block">PLASTIC WASTE</span>
              <span className="text-[#183D2A] block">COLLECTION</span>
            </h1>

            {/* Description */}
            <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-9">
              We collect plastic waste from homes, shops, communities
              <br className="hidden md:inline" />
              and industries and recycle it into clean energy.
            </p>

            {/* Four Feature Items */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-10 pb-2 border-b border-transparent">
              {features.map((feat, idx) => {
                let borderClasses = "";
                if (idx === 0) {
                  borderClasses = "border-r border-b lg:border-b-0 border-[#D8E2DA] pb-4 lg:pb-0";
                } else if (idx === 1) {
                  borderClasses =
                    "border-b lg:border-b-0 lg:border-r border-[#D8E2DA] pb-4 lg:pb-0";
                } else if (idx === 2) {
                  borderClasses = "border-r border-[#D8E2DA] pt-4 lg:pt-0";
                } else {
                  borderClasses = "border-none pt-4 lg:pt-0";
                }

                return (
                  <HeroFeature
                    key={idx}
                    icon={feat.icon}
                    title={feat.title}
                    desc={feat.desc}
                    borderClasses={borderClasses}
                  />
                );
              })}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full">
              {/* Primary Button */}
              <Link
                to="/book-pickup"
                className="flex items-center justify-center gap-2.5 bg-[#FFC400] text-[#123D27] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#ffcd1f] h-[48px]"
              >
                <Calendar className="w-4 h-4 flex-shrink-0" strokeWidth={2.5} />
                <span>SCHEDULE A PICKUP</span>
              </Link>

              {/* Secondary Button */}
              <a
                href="#accept"
                className="flex items-center justify-center gap-2.5 bg-white border-2 border-[#08752F] text-[#08752F] font-sans font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-lg transition-all hover:bg-[#08752F]/5 h-[48px]"
              >
                <span>KNOW WHAT WE ACCEPT</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0" strokeWidth={2.5} />
              </a>
            </div>
          </div>

          {/* Mobile/Tablet Image Layout (rendered below the text layout, hidden on desktop) */}
          <div className="lg:hidden w-full min-h-[320px] md:min-h-[400px] relative mt-4 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden">
            <SafeImage
              src="/images/hero/waste-banner.webp"
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
              fallbackHeight="min-h-[320px]"
            />
            {/* Edge fade for mobile layout visual balance */}
            <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
};
