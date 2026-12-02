import React from "react";
import { Calendar, Truck, Recycle, Flame, Leaf, ArrowRight } from "lucide-react";

interface TimelineStep {
  number: number;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
}

export const WasteCollectionTimeline: React.FC = () => {
  const steps: TimelineStep[] = [
    {
      number: 1,
      title: "Request Pickup",
      description: "You schedule a pickup online or by phone in under a minute.",
      icon: Calendar,
    },
    {
      number: 2,
      title: "Collection Vehicle Arrives",
      description: "Our professional eco-collection team arrives at your doorstep.",
      icon: Truck,
    },
    {
      number: 3,
      title: "Waste Sorting & Verification",
      description: "Collected waste is sorted, cleaned, and verified for safe recycling.",
      icon: Recycle,
    },
    {
      number: 4,
      title: "Plastic Recycling / Fuel Conversion",
      description: "Processed plastics are converted into high-grade green fuel.",
      icon: Flame,
    },
    {
      number: 5,
      title: "Sustainable Clean Energy",
      description: "The fuel is distributed as clean, affordable cooking energy for communities.",
      icon: Leaf,
    },
  ];

  return (
    <section className="w-full mt-20">
      <div className="text-center mb-10">
        <div className="flex justify-center items-center gap-2 text-[#0B6B37] font-sans font-bold text-xs uppercase tracking-wider">
          <span className="h-[2px] w-8 bg-[#0B6B37]/30" />
          <span>Our Process</span>
          <span className="h-[2px] w-8 bg-[#0B6B37]/30" />
        </div>
        <h2 className="font-condensed font-extrabold text-3xl md:text-4xl text-[#084E2A] mt-2 uppercase tracking-wide">
          Our Plastic Waste Collection Process
        </h2>
      </div>

      <div className="rounded-[20px] bg-white border border-[#D8E2DA] p-8 md:p-12 shadow-sm hover:shadow-md transition-shadow duration-300">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-4">
          {steps.map((step, idx) => {
            const IconComponent = step.icon;
            return (
              <React.Fragment key={step.number}>
                {/* Timeline Step Item */}
                <div className="flex flex-col items-center text-center group max-w-[220px] w-full flex-1">
                  {/* Circle Icon Container */}
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-[#EEF8EE] border-2 border-transparent group-hover:border-[#0B6B37]/20 group-hover:scale-105 flex items-center justify-center text-[#0B6B37] shadow-sm transition-all duration-300">
                      <IconComponent className="w-9 h-9 stroke-[1.5]" />
                    </div>
                    {/* Floating Step Number */}
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#FFC629] text-[#123D27] text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
                      {step.number}
                    </div>
                  </div>

                  {/* Title & Desc */}
                  <h3 className="font-condensed font-bold text-sm text-[#084E2A] uppercase tracking-wider mt-4 leading-tight">
                    {step.number}. {step.title}
                  </h3>

                  <p className="text-[11px] text-[#222222]/70 leading-relaxed font-sans mt-2">
                    {step.description}
                  </p>
                </div>

                {/* Arrow Connector (Hidden after the last item and on small screens) */}
                {idx < steps.length - 1 && (
                  <>
                    {/* Desktop Arrow */}
                    <div className="hidden lg:flex items-center text-[#0B6B37]/40 w-8 justify-center">
                      <ArrowRight className="w-6 h-6 animate-pulse" strokeWidth={1.8} />
                    </div>
                    {/* Mobile Down Connector */}
                    <div className="lg:hidden flex items-center text-[#0B6B37]/40 h-6">
                      <svg
                        className="w-5 h-5 animate-bounce"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 13l-7 7-7-7m14-6l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
};
