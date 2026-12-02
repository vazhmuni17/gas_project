import React from "react";
import { Handshake, ShieldCheck, Award, TrendingUp } from "lucide-react";
import { SafeImage } from "./SafeImage";

interface FeatureProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  borderClasses: string;
}

const HeroFeature: React.FC<FeatureProps> = ({ icon, title, desc, borderClasses }) => {
  return (
    <div className={`flex flex-col items-center text-center px-4 py-2 ${borderClasses} w-full`}>
      <div className="h-12 flex items-center justify-center mb-2.5 text-[#198A32]">{icon}</div>
      <h3 className="font-condensed font-bold text-sm tracking-wide text-[#07552F] uppercase leading-tight">
        {title}
      </h3>
      <p className="text-[11px] text-[#202020]/75 leading-relaxed mt-1 whitespace-pre-line max-w-[130px]">
        {desc}
      </p>
    </div>
  );
};

export const PartnerHero: React.FC = () => {
  const features = [
    {
      icon: <Handshake className="w-11 h-11 text-[#198A32]" strokeWidth={1.5} />,
      title: "Strong Support",
      desc: "Marketing, Training\n& Sales Tools",
    },
    {
      icon: <ShieldCheck className="w-11 h-11 text-[#198A32]" strokeWidth={1.5} />,
      title: "Trusted Brand",
      desc: "Proven Process &\nQuality Fuel",
    },
    {
      icon: <Award className="w-11 h-11 text-[#198A32]" strokeWidth={1.5} />,
      title: "Profitable",
      desc: "Attractive Margins\n& Incentives",
    },
    {
      icon: <TrendingUp className="w-11 h-11 text-[#198A32]" strokeWidth={1.5} />,
      title: "Growing Market",
      desc: "Rising Demand for\nEco-friendly Fuel",
    },
  ];

  return (
    <section className="w-full bg-white relative overflow-hidden">
      {/* Desktop Right Side Image */}
      <div className="hidden lg:block absolute inset-y-0 right-0 w-[53%] h-full">
        <SafeImage
          src="/images/partner/hero-partner.png"
          alt="Business partners shaking hands in front of eco clean energy facility"
          className="w-full h-full object-cover object-center"
        />
        {/* Smooth white-to-transparent overlay */}
        <div className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-white via-white/80 to-transparent pointer-events-none" />
      </div>

      <div className="w-full px-4 md:px-8 lg:px-12 mx-auto max-w-[1680px] relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[47%_53%] gap-0 items-stretch min-h-[580px] lg:min-h-[660px] xl:min-h-[720px]">
          {/* Left Content Area */}
          <div className="flex flex-col justify-center py-10 lg:py-16 pr-0 lg:pr-8 xl:pr-14">
            {/* Eyebrow Label */}
            <div className="flex items-center gap-2 text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider mb-3">
              <svg
                className="w-4 h-4 text-[#198A32] fill-[#198A32]/10 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3c-1.2 3-3 5.5-6 7 2.5 1.5 5 2.5 6 5.5 1-3 3.5-4 6-5.5-3-1.5-4.8-4-6-7z"
                  fill="#198A32"
                />
              </svg>
              <span>BUILD A GREENER FUTURE WITH AAZHYORIN</span>
            </div>

            {/* Headline */}
            <h1 className="font-condensed font-bold uppercase tracking-tight text-left leading-[0.92] text-5xl md:text-6xl lg:text-[76px] xl:text-[88px] mb-5">
              <span className="text-[#198A32] block">PARTNER</span>
              <span className="text-[#0B4F2E] block">WITH US</span>
            </h1>

            {/* Description */}
            <p className="text-[#202020] font-sans text-sm md:text-base leading-relaxed max-w-[560px] mb-9">
              Join hands with Aazhyorin Cleantech as a distributor, dealer, franchise or waste
              collection partner and build a clean, sustainable and profitable future.
            </p>

            {/* Four Feature Items */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 w-full mb-10 pb-2 border-b border-transparent">
              {features.map((feat, idx) => {
                let borderClasses = "";
                if (idx === 0) {
                  borderClasses = "border-r border-b lg:border-b-0 border-[#D7E1D8] pb-4 lg:pb-0";
                } else if (idx === 1) {
                  borderClasses =
                    "border-b lg:border-b-0 lg:border-r border-[#D7E1D8] pb-4 lg:pb-0";
                } else if (idx === 2) {
                  borderClasses = "border-r border-[#D7E1D8] pt-4 lg:pt-0";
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
              <a
                href="#apply"
                className="flex items-center justify-center gap-2.5 bg-[#B6D936] text-[#07552F] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg transition-colors hover:bg-[#c2e43f] h-[48px]"
              >
                <Handshake className="w-4 h-4 flex-shrink-0" strokeWidth={2.5} />
                <span>APPLY FOR PARTNERSHIP</span>
              </a>
            </div>
          </div>

          {/* Mobile/Tablet Image Layout */}
          <div className="lg:hidden w-full min-h-[320px] md:min-h-[400px] relative mt-4 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden">
            <SafeImage
              src="/images/partner/hero-partner.png"
              alt="Business partners shaking hands"
              className="absolute inset-0 w-full h-full object-cover object-center rounded-xl"
              fallbackHeight="min-h-[320px]"
            />
            <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
};
