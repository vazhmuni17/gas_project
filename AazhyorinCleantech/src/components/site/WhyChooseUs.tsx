import React from "react";
import { Check } from "lucide-react";
import { ImpactStatistics } from "./ImpactStatistics";

const RecyclingBinIllustration: React.FC = () => (
  <svg
    className="w-48 h-48 sm:w-56 sm:h-56 mx-auto object-contain hover:rotate-3 transition-transform duration-500"
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Eco background glow */}
    <circle cx="100" cy="115" r="55" fill="#EEF8EE" />

    {/* Foliage leaves background */}
    <g stroke="#0B6B37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Left Leaf */}
      <path d="M45 155 C35 125 55 105 70 100 C60 125 50 145 45 155 Z" fill="#D8E2DA" />
      {/* Right Leaf */}
      <path d="M155 155 C165 125 145 105 130 100 C140 125 150 145 155 155 Z" fill="#D8E2DA" />
      {/* Small floating leaves */}
      <path d="M30 80 C25 65 35 55 42 52 C38 65 32 75 30 80 Z" fill="#EEF8EE" strokeWidth="1" />
      <path
        d="M170 80 C175 65 165 55 158 52 C162 65 168 75 170 80 Z"
        fill="#EEF8EE"
        strokeWidth="1"
      />
    </g>

    {/* Translucent plastic bottles sticking out */}
    {/* Bottle Left */}
    <g transform="translate(62, 45) rotate(-18)">
      <rect
        x="0"
        y="10"
        width="15"
        height="35"
        rx="3"
        fill="#E0F2FE"
        fillOpacity="0.85"
        stroke="#08752F"
        strokeWidth="1.5"
      />
      <path d="M3 10 V4 H12 V10" stroke="#08752F" strokeWidth="1.5" fill="#E0F2FE" />
      <rect x="5" y="1" width="5" height="3" fill="#38BDF8" rx="0.5" />
      {/* Bottle ribs */}
      <line x1="3" y1="18" x2="12" y2="18" stroke="#08752F" strokeWidth="1" opacity="0.3" />
      <line x1="3" y1="26" x2="12" y2="26" stroke="#08752F" strokeWidth="1" opacity="0.3" />
    </g>

    {/* Bottle Right */}
    <g transform="translate(122, 45) rotate(22)">
      <rect
        x="0"
        y="10"
        width="15"
        height="35"
        rx="3"
        fill="#E0F2FE"
        fillOpacity="0.85"
        stroke="#08752F"
        strokeWidth="1.5"
      />
      <path d="M3 10 V4 H12 V10" stroke="#08752F" strokeWidth="1.5" fill="#E0F2FE" />
      <rect x="5" y="1" width="5" height="3" fill="#38BDF8" rx="0.5" />
      {/* Bottle ribs */}
      <line x1="3" y1="18" x2="12" y2="18" stroke="#08752F" strokeWidth="1" opacity="0.3" />
      <line x1="3" y1="26" x2="12" y2="26" stroke="#08752F" strokeWidth="1" opacity="0.3" />
    </g>

    {/* Bottle Middle */}
    <g transform="translate(92, 38) rotate(2)">
      <rect
        x="0"
        y="10"
        width="16"
        height="38"
        rx="3"
        fill="#E0F2FE"
        fillOpacity="0.9"
        stroke="#08752F"
        strokeWidth="1.5"
      />
      <path d="M3 10 V4 H13 V10" stroke="#08752F" strokeWidth="1.5" fill="#E0F2FE" />
      <rect x="5" y="1" width="6" height="3" fill="#38BDF8" rx="0.5" />
      {/* Bottle ribs */}
      <line x1="3" y1="18" x2="13" y2="18" stroke="#08752F" strokeWidth="1" opacity="0.3" />
      <line x1="3" y1="26" x2="13" y2="26" stroke="#08752F" strokeWidth="1" opacity="0.3" />
      <line x1="3" y1="34" x2="13" y2="34" stroke="#08752F" strokeWidth="1" opacity="0.3" />
    </g>

    {/* Recycling Bin Body */}
    {/* Bin Rim Lid */}
    <path
      d="M42 75 H158 C163 75 163 82 158 82 H42 C37 82 37 75 42 75 Z"
      fill="#0B6B37"
      stroke="#084E2A"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Bin tapered body */}
    <path
      d="M50 82 H150 L137 175 C136 178 133 180 129 180 H71 C67 180 64 178 63 175 L50 82 Z"
      fill="#0B6B37"
      stroke="#084E2A"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Structural Ribs on Bin */}
    <line x1="72" y1="96" x2="78" y2="164" stroke="#084E2A" strokeWidth="2" strokeLinecap="round" />
    <line
      x1="100"
      y1="96"
      x2="100"
      y2="164"
      stroke="#084E2A"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <line
      x1="128"
      y1="96"
      x2="122"
      y2="164"
      stroke="#084E2A"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Recycling Logo on Bin Front */}
    <g transform="translate(86, 110) scale(1.1)">
      <path
        d="M7.5 19H18.5M18.5 19L15.5 16M18.5 19L15.5 22"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 19L13 9M13 9L15.5 6.5M13 9L10 6.5"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 9L7.5 19M7.5 19L4.5 16.5M7.5 19L10 16.5"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

export const WhyChooseUs: React.FC = () => {
  const checklist = [
    { title: "Doorstep Pickup", desc: "Convenient scheduling from your home, office, or store." },
    {
      title: "Environmentally Responsible Disposal",
      desc: "100% recycling to convert waste into clean, emission-reducing fuel.",
    },
    {
      title: "Transparent Collection Process",
      desc: "Clear weighing, verification, and digital receipt tracking.",
    },
    {
      title: "Trained Collection Team",
      desc: "Professional staff equipped with safe, hygienic handling tools.",
    },
    {
      title: "Supports Circular Economy",
      desc: "Reintroducing plastic waste as valuable clean energy resources.",
    },
    {
      title: "Helps Reduce Plastic Pollution",
      desc: "Keeping local landfills, waterways, and communities clean.",
    },
  ];

  return (
    <section className="w-full mt-16">
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6 items-stretch">
        {/* Left Column Card */}
        <div className="rounded-[20px] bg-white border border-[#D8E2DA] p-7 md:p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
          <div>
            {/* Title */}
            <h2 className="font-condensed font-extrabold text-[22px] tracking-wide text-[#084E2A] uppercase mb-6">
              Why Choose Aazhyorin Waste Collection?
            </h2>

            {/* Content sub-grid (checklist + illustration side-by-side on md screens) */}
            <div className="grid grid-cols-1 md:grid-cols-[1.3fr_0.7fr] gap-6 items-center">
              {/* Checklist */}
              <ul className="space-y-4">
                {checklist.map((item) => (
                  <li key={item.title} className="flex items-start gap-3 group">
                    <div className="bg-[#EEF8EE] text-[#0B6B37] p-1 rounded-full flex-shrink-0 mt-0.5 group-hover:bg-[#0B6B37] group-hover:text-white transition-colors duration-200">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#084E2A] font-sans leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-[#222222]/70 leading-normal font-sans mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Illustration Container */}
              <div className="flex items-center justify-center bg-[#EEF8EE]/10 rounded-2xl border border-dashed border-[#D8E2DA] p-4 h-full min-h-[220px]">
                <RecyclingBinIllustration />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Impact statistics dashboard card) */}
        <div>
          <ImpactStatistics />
        </div>
      </div>
    </section>
  );
};
