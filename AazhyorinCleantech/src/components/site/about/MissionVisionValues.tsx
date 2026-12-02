import React from "react";
import { Target, Eye, Heart, Check } from "lucide-react";

const LeafIcon: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    className={`w-6 h-6 text-[#0B6B37] fill-[#0B6B37]/10 flex-shrink-0 ${flip ? "transform -scale-x-100" : ""}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2.2"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3c-1.2 3-3 5.5-6 7 2.5 1.5 5 2.5 6 5.5 1-3 3.5-4 6-5.5-3-1.5-4.8-4-6-7z"
      fill="currentColor"
    />
  </svg>
);

export const MissionVisionValues: React.FC = () => {
  const values = [
    "Sustainability First",
    "Integrity & Transparency",
    "Innovation with Purpose",
    "Safety & Quality",
    "Community Empowerment",
  ];

  return (
    <section className="w-full mt-24">
      {/* Title with Leaf Dividers */}
      <div className="flex items-center justify-center gap-4 mb-12">
        <LeafIcon />
        <h2 className="font-condensed font-extrabold text-2xl md:text-3xl text-[#084E2A] uppercase tracking-wider text-center">
          Our Mission, Vision & Values
        </h2>
        <LeafIcon flip />
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Card 1: Mission */}
        <div className="rounded-[20px] bg-white border border-[#E6E6E6] p-8 shadow-sm flex flex-col items-center text-center hover:shadow-md transition-shadow duration-300">
          <div className="w-16 h-16 rounded-full bg-[#EEF8EE] border border-[#0B6B37]/20 flex items-center justify-center text-[#0B6B37] mb-6 shadow-inner">
            <Target className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h3 className="font-condensed font-extrabold text-xl text-[#084E2A] uppercase tracking-wider mb-4">
            Our Mission
          </h3>
          <p className="text-xs md:text-sm text-[#222222]/75 leading-relaxed font-sans max-w-[280px]">
            To collect plastic waste, convert it into clean energy and deliver affordable cooking
            fuel while creating a positive environmental and social impact.
          </p>
        </div>

        {/* Card 2: Vision */}
        <div className="rounded-[20px] bg-white border border-[#E6E6E6] p-8 shadow-sm flex flex-col items-center text-center hover:shadow-md transition-shadow duration-300">
          <div className="w-16 h-16 rounded-full bg-[#EEF8EE] border border-[#0B6B37]/20 flex items-center justify-center text-[#0B6B37] mb-6 shadow-inner">
            <Eye className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h3 className="font-condensed font-extrabold text-xl text-[#084E2A] uppercase tracking-wider mb-4">
            Our Vision
          </h3>
          <p className="text-xs md:text-sm text-[#222222]/75 leading-relaxed font-sans max-w-[280px]">
            To become India's most trusted clean energy brand and lead the way towards a
            plastic-free, sustainable future.
          </p>
        </div>

        {/* Card 3: Values */}
        <div className="rounded-[20px] bg-white border border-[#E6E6E6] p-8 shadow-sm flex flex-col items-center hover:shadow-md transition-shadow duration-300">
          <div className="w-16 h-16 rounded-full bg-[#EEF8EE] border border-[#0B6B37]/20 flex items-center justify-center text-[#0B6B37] mb-6 shadow-inner mx-auto">
            <Heart className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h3 className="font-condensed font-extrabold text-xl text-[#084E2A] uppercase tracking-wider mb-4 text-center">
            Our Values
          </h3>

          <ul className="space-y-2.5 w-full max-w-[240px] mx-auto text-left font-sans text-xs md:text-sm text-[#222222]/80">
            {values.map((val) => (
              <li key={val} className="flex items-center gap-2.5">
                <div className="w-4 h-4 rounded-full bg-[#EEF8EE] text-[#0B6B37] flex items-center justify-center flex-shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                </div>
                <span className="font-semibold">{val}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
