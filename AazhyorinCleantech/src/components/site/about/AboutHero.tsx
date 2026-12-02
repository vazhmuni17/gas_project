import React from "react";
import { Leaf, Recycle, ShieldCheck, Heart } from "lucide-react";
import { SafeImage } from "@/components/site/SafeImage";

interface FeatureProps {
  icon: React.ComponentType<any>;
  title: string;
}

const HeroFeature: React.FC<FeatureProps> = ({ icon: IconComponent, title }) => (
  <div className="flex flex-col items-center text-center p-3">
    <div className="w-12 h-12 rounded-full bg-[#EEF8EE] flex items-center justify-center text-[#0B6B37] border border-[#0B6B37]/10 mb-2.5 shadow-sm hover:scale-105 transition-transform duration-300">
      <IconComponent className="w-5 h-5 stroke-[1.8]" />
    </div>
    <span className="text-[11px] font-bold text-[#084E2A] uppercase leading-tight font-sans tracking-wide">
      {title}
    </span>
  </div>
);

export const AboutHero: React.FC = () => {
  const features = [
    { icon: Leaf, title: "Sustainable Solutions" },
    { icon: Recycle, title: "Waste to Energy" },
    { icon: ShieldCheck, title: "Safe & Reliable" },
    { icon: Heart, title: "Better for Everyone" },
  ];

  return (
    <section className="w-full bg-white relative overflow-hidden border-b border-[#D8E2DA]/30">
      <div className="w-full px-4 md:px-8 lg:px-12 mx-auto max-w-[1680px]">
        <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-8 items-center min-h-[520px] lg:min-h-[580px]">
          {/* Left Column Content */}
          <div className="flex flex-col justify-center py-10 lg:py-16 pr-0 lg:pr-8 xl:pr-12 relative z-10">
            {/* Label */}
            <span className="text-xs font-bold text-[#0B6B37] tracking-widest uppercase mb-2">
              ABOUT US
            </span>

            {/* Title */}
            <h1 className="font-condensed font-extrabold text-5xl md:text-6xl lg:text-[72px] tracking-tight leading-[0.95] text-left uppercase mb-6">
              <span className="text-[#0B6B37] block">Cleaner Planet.</span>
              <span className="text-[#084E2A] block">Greener Tomorrow.</span>
            </h1>

            {/* Description */}
            <p className="text-sm md:text-base text-[#222222]/85 font-sans leading-relaxed max-w-[520px] mb-8">
              Aazhyorin Cleantech is on a mission to turn plastic waste into clean cooking energy.
              We collect, convert and create sustainable fuel that powers homes and businesses while
              protecting our environment.
            </p>

            {/* 4 Feature Items */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#D8E2DA]/40 pt-8 max-w-[540px]">
              {features.map((feat) => (
                <HeroFeature key={feat.title} icon={feat.icon} title={feat.title} />
              ))}
            </div>
          </div>

          <div className="relative w-full h-[360px] md:h-[480px] lg:h-full lg:min-h-[580px] overflow-hidden lg:rounded-l-[280px] flex items-center justify-center bg-gray-50">
            <SafeImage
              src="/images/hero/about-banner.webp"
              alt="Aazhyorin facility showing cylinders, delivery truck and collection bin"
              className="w-full h-full object-cover lg:absolute lg:inset-y-0 lg:right-0 lg:w-[100%] shadow-lg"
              fallbackHeight="min-h-[360px] lg:min-h-[580px]"
            />
            {/* Smooth white overlay on the left curve on desktop */}
            <div className="hidden lg:block absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
};
