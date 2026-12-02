import React, { useState } from "react";
import { Check } from "lucide-react";

const CategoryFallbackIcon: React.FC<{ alt: string }> = ({ alt }) => {
  const normalized = alt.toLowerCase();

  if (normalized.includes("bottle")) {
    return (
      <svg className="w-12 h-12 text-[#0B6B37]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 2h4v3h-4zM9 5h6v3l1 2v11a1 1 0 01-1 1H9a1 1 0 01-1-1V10l1-2V5zM9 14h6" />
      </svg>
    );
  }
  if (normalized.includes("container")) {
    return (
      <svg className="w-12 h-12 text-[#0B6B37]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M5 7v11a1 1 0 001 1h12a1 1 0 001-1V7M9 11h6" />
      </svg>
    );
  }
  if (normalized.includes("packag")) {
    return (
      <svg className="w-12 h-12 text-[#0B6B37]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    );
  }
  if (normalized.includes("bag") || normalized.includes("film")) {
    return (
      <svg className="w-12 h-12 text-[#0B6B37]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    );
  }
  if (normalized.includes("household")) {
    return (
      <svg className="w-12 h-12 text-[#0B6B37]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    );
  }
  // Industrial / Default
  return (
    <svg className="w-12 h-12 text-[#0B6B37]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
};

const WasteImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="w-full h-full rounded-xl bg-[#EEF8EE] flex items-center justify-center text-[#0B6B37]">
        <CategoryFallbackIcon alt={alt} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className="w-full h-full object-contain p-1 group-hover:scale-110 transition-transform duration-300"
    />
  );
};

// Resin Identification Code (RIC) recycling triangle symbol with centered number
const RecycleSymbol: React.FC<{ num: number }> = ({ num }) => (
  <svg
    className="w-14 h-14 sm:w-16 sm:h-16 text-[#0B6B37] group-hover:scale-110 transition-transform duration-300 drop-shadow-sm"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Top to Bottom-Right chasing arrow */}
    <path d="M 13.5 4.5 L 19.5 15 M 19.5 15 L 18.5 11.8 M 19.5 15 L 16.2 13.8" />
    {/* Bottom-Right to Bottom-Left chasing arrow */}
    <path d="M 18.5 19.5 H 5.5 M 5.5 19.5 L 8.8 17 M 5.5 19.5 L 8.8 22" />
    {/* Bottom-Left to Top chasing arrow */}
    <path d="M 4.5 15 L 10.5 4.5 M 10.5 4.5 L 7.5 5.8 M 10.5 4.5 L 10.8 7.8" />
    {/* Centered Resin Code Number */}
    <text
      x="12"
      y="14.2"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize="7.5"
      fontWeight="900"
      fill="#084E2A"
      stroke="none"
      className="font-sans select-none"
    >
      {num}
    </text>
  </svg>
);

interface WasteCategory {
  code: number;
  name: string;
  desc: string;
}

interface WasteItem {
  name: string;
  src: string;
}

export const AcceptedWasteCard: React.FC = () => {
  const categories: WasteCategory[] = [
    { code: 1, name: "PETE", desc: "Polyethylene Terephthalate" },
    { code: 2, name: "HDPE", desc: "High-Density Polyethylene" },
    { code: 3, name: "PVC", desc: "Polyvinyl Chloride" },
    { code: 4, name: "LDPE", desc: "Low-Density Polyethylene" },
    { code: 5, name: "PP", desc: "Polypropylene" },
    { code: 6, name: "PS", desc: "Polystyrene" },
    { code: 7, name: "OTHER", desc: "Other Plastics" },
  ];

  const items: WasteItem[] = [
    { name: "Plastic Bottles", src: "/images/waste/plastic-bottles.png" },
    { name: "Containers", src: "/images/waste/containers.png" },
    { name: "Packaging Materials", src: "/images/waste/packaging.png" },
    { name: "Carry Bags & Films", src: "/images/waste/carry-bags.png" },
    { name: "Household Plastics", src: "/images/waste/household.png" },
    { name: "Industrial Plastics", src: "/images/waste/industrial.png" },
  ];

  return (
    <div className="rounded-[20px] bg-white border border-[#D8E2DA] p-7 md:p-8 shadow-sm flex flex-col justify-between h-full hover:shadow-md transition-shadow duration-300">
      <div>
        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="bg-[#EEF8EE] p-2.5 rounded-full text-[#0B6B37]">
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="font-condensed font-extrabold text-[22px] tracking-wide text-[#084E2A] uppercase">
            What Plastic Waste We Accept
          </h2>
        </div>

        <p className="text-xs text-[#222222]/70 font-sans mt-3">
          We accept a wide range of plastic materials categorized by the resin identification codes
          (1–7).
        </p>

        {/* Recycling codes grid */}
        <div className="mt-6 grid grid-cols-4 sm:grid-cols-7 gap-3 text-center">
          {categories.map((cat) => (
            <div key={cat.code} className="flex flex-col items-center group">
              <RecycleSymbol num={cat.code} />
              <span className="text-[10px] font-bold text-[#084E2A] mt-1.5 group-hover:text-[#0B6B37] transition-colors">
                {cat.name}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-[#D8E2DA] my-6" />

        {/* Accepted Products items */}
        <h3 className="font-condensed font-bold text-xs uppercase tracking-wider text-[#084E2A]/80 mb-4">
          Common Recyclable Items We Collect
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {items.map((item) => (
            <div
              key={item.name}
              className="flex flex-col items-center text-center p-3.5 sm:p-4 rounded-2xl bg-[#EEF8EE]/40 border border-transparent hover:border-[#0B6B37]/20 hover:bg-[#EEF8EE]/70 transition-all duration-300 group"
            >
              <div className="w-full aspect-square rounded-2xl bg-white flex items-center justify-center shadow-md p-2 group-hover:scale-105 transition-transform duration-300 overflow-hidden">
                <WasteImage src={item.src} alt={item.name} />
              </div>
              <span className="mt-3 text-xs sm:text-sm font-bold text-[#222222]/90 group-hover:text-[#084E2A] transition-colors leading-tight">
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Note in Footer */}
      <div className="mt-8 rounded-xl bg-[#EEF8EE] border border-[#0B6B37]/10 p-3.5 flex items-start gap-2.5">
        <div className="bg-[#0B6B37] text-white p-0.5 rounded-full mt-0.5 flex-shrink-0">
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </div>
        <span className="text-xs font-semibold text-[#084E2A] leading-normal font-sans">
          Clean, Dry & Segregated Plastic Waste is Preferred
        </span>
      </div>
    </div>
  );
};
