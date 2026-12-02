import React from "react";
import { Recycle, MapPin, Users, Globe } from "lucide-react";

interface StatItem {
  icon: React.ComponentType<any>;
  value: string;
  subLabel?: string;
  label: string;
}

export const ImpactStatistics: React.FC = () => {
  const stats: StatItem[] = [
    {
      icon: Recycle,
      value: "25,000+",
      subLabel: "KG",
      label: "Plastic Waste Collected",
    },
    {
      icon: MapPin,
      value: "500+",
      label: "Pickup Locations",
    },
    {
      icon: Users,
      value: "200+",
      label: "Communities Served",
    },
    {
      icon: Globe,
      value: "40%",
      label: "Reduction in Carbon Emissions",
    },
  ];

  return (
    <div className="rounded-[20px] bg-[#084E2A] text-white p-7 md:p-8 flex flex-col justify-center h-full shadow-sm hover:shadow-md transition-shadow duration-300 relative overflow-hidden">
      {/* Background Subtle Leaf Design */}
      <div className="absolute right-0 bottom-0 opacity-[0.03] pointer-events-none translate-x-12 translate-y-12">
        <svg className="w-72 h-72" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17 3H21v4H17V3m-2 6H19v4H15V9m-4 6H13v4H11V15m-4 4H9v2H7V19m-4 0H5v2H3V19M17 19H19v2H17V19M3 13H5v4H3V13m0-6H5v4H3V7m0-4H5v2H3V3M7 3H9v4H7V3m0 6H9v4H7V9m0 6H9v2H7V15m4-12H13v4H11V3m0 6H13v4H11V9m4-6H15v4H15V3z" />
        </svg>
      </div>

      <div className="relative z-10">
        {/* Title */}
        <div className="flex items-center gap-2 mb-6">
          <svg
            className="w-5 h-5 text-[#FFC629] fill-[#FFC629]/10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <h2 className="font-condensed font-extrabold text-[19px] tracking-wider uppercase text-white">
            Our Impact So Far
          </h2>
        </div>

        {/* Grid layout */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((stat, idx) => {
            const IconComponent = stat.icon;
            return (
              <div
                key={stat.label}
                className={`flex flex-col items-center justify-between ${idx < stats.length - 1 ? "md:border-r md:border-white/10 pr-2" : ""
                  }`}
              >
                {/* Metric Icon */}
                <div className="h-10 flex items-center justify-center text-[#FFC629] mb-3 hover:scale-110 transition-transform duration-300">
                  <IconComponent className="w-8 h-8 stroke-[1.8]" />
                </div>

                {/* Metric Value */}
                <div className="flex items-baseline justify-center">
                  <span className="font-condensed font-black text-3xl md:text-[34px] tracking-tight text-[#FFC629]">
                    {stat.value}
                  </span>
                  {stat.subLabel && (
                    <span className="text-[10px] font-bold text-white/60 ml-0.5 uppercase">
                      {stat.subLabel}
                    </span>
                  )}
                </div>

                {/* Metric Label */}
                <p className="text-[11px] text-white/80 leading-snug font-sans mt-2 max-w-[110px] uppercase font-bold tracking-wider">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
