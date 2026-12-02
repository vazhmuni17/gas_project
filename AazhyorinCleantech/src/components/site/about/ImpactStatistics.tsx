import React, { useState } from "react";
import { Recycle, Flame, Users, Leaf, MapPin } from "lucide-react";

interface StatItem {
  icon: React.ComponentType<any>;
  value: string;
  subLabel?: string;
  label: string;
}

export const ImpactStatistics: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  const stats: StatItem[] = [
    {
      icon: Recycle,
      value: "25,000+",
      subLabel: "KG",
      label: "Plastic Waste Collected",
    },
    {
      icon: Flame,
      value: "12,000+",
      label: "Cylinders Delivered",
    },
    {
      icon: Users,
      value: "5,000+",
      label: "Happy Customers",
    },
    {
      icon: Leaf,
      value: "40%",
      label: "Lower Carbon Emissions",
    },
    {
      icon: MapPin,
      value: "200+",
      label: "Collection Locations",
    },
  ];

  return (
    <section className="w-full mt-24">
      <div className="relative rounded-[20px] bg-[#084E2A] text-white p-8 md:p-10 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-[#0B6B37]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center">
          {/* Left Block: Title and 5 Stats */}
          <div className="flex flex-col">
            {/* Title */}
            <h2 className="font-condensed font-extrabold text-[19px] tracking-wider uppercase text-white mb-8 text-left">
              Our Impact So Far
            </h2>

            {/* 5 Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-center lg:text-left">
              {stats.map((stat, idx) => {
                const IconComponent = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={`flex flex-col items-center lg:items-start ${
                      idx < stats.length - 1 ? "lg:border-r lg:border-white/10 lg:pr-6" : ""
                    }`}
                  >
                    {/* Icon */}
                    <div className="h-10 flex items-center justify-center text-[#FFC629] mb-3 hover:scale-110 transition-transform duration-300">
                      <IconComponent className="w-8 h-8 stroke-[1.8]" />
                    </div>

                    {/* Value */}
                    <div className="flex items-baseline justify-center lg:justify-start">
                      <span className="font-condensed font-black text-3xl tracking-tight text-[#FFC629]">
                        {stat.value}
                      </span>
                      {stat.subLabel && (
                        <span className="text-[10px] font-bold text-white/60 ml-0.5 uppercase">
                          {stat.subLabel}
                        </span>
                      )}
                    </div>

                    {/* Label */}
                    <p className="text-[10px] text-white/80 leading-snug font-sans mt-1.5 uppercase font-bold tracking-wider max-w-[120px]">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Block: Hands holding globe image */}
          <div className="flex justify-center items-center">
            <div className="relative w-36 h-36 md:w-40 md:h-40 rounded-full bg-white/5 border border-white/15 flex items-center justify-center shadow-lg group overflow-hidden">
              {imgError ? (
                <div className="flex w-[85%] h-[85%] items-center justify-center rounded-full border-2 border-dashed border-gray-400 bg-gray-50 text-gray-400 text-[9px] font-bold text-center p-2 uppercase">
                  Replace with /images/about/earth.png
                </div>
              ) : (
                <img
                  src="/images/about/earth.png"
                  alt="Hands holding a green earth globe illustration"
                  onError={() => setImgError(true)}
                  className="w-[85%] h-[85%] object-contain group-hover:scale-105 transition-transform duration-500"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
