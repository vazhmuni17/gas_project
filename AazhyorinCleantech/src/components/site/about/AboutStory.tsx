import React from "react";
import { ArrowRight } from "lucide-react";
import { SafeImage } from "@/components/site/SafeImage";

export const AboutStory: React.FC = () => {
  return (
    <section className="w-full mt-20">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr_0.9fr] gap-8 items-stretch">
        {/* Left Column: Hands Holding Plastic Waste Image */}
        <div className="relative group overflow-hidden rounded-[20px] shadow-sm min-h-[320px] lg:min-h-auto flex items-center justify-center bg-gray-50">
          <SafeImage
            src="/images/about/story.jpg"
            alt="Hands holding shredded recycled plastic waste flakes"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 rounded-[20px]"
            fallbackHeight="min-h-[320px]"
          />
          {/* Decorative absolute leaves on bottom-left */}
          <div className="absolute bottom-4 left-4 bg-[#EEF8EE] p-2 rounded-xl border border-[#0B6B37]/10 flex items-center justify-center text-[#0B6B37] shadow-sm animate-pulse">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3c-1.2 3-3 5.5-6 7 2.5 1.5 5 2.5 6 5.5 1-3 3.5-4 6-5.5-3-1.5-4.8-4-6-7z"
                fill="currentColor"
              />
            </svg>
          </div>
        </div>

        {/* Center Column: Text Content */}
        <div className="flex flex-col justify-center px-2 py-4">
          <span className="text-[10px] font-bold text-[#0B6B37] tracking-widest uppercase mb-2 block font-sans">
            OUR STORY
          </span>
          <h2 className="font-condensed font-extrabold text-[28px] md:text-3xl text-[#084E2A] uppercase leading-tight tracking-wide mb-5">
            From Waste to Worth
          </h2>
          <div className="space-y-4 text-xs md:text-sm text-[#222222]/80 leading-relaxed font-sans">
            <p>
              The idea for Aazhyorin Cleantech was born out of a simple question – What if the
              plastic we throw away every day could be turned into something valuable and
              sustainable?
            </p>
            <p>
              Driven by innovation and a commitment to the environment, we developed an advanced
              pyrolysis process that converts plastic waste into clean, non-toxic fuel. Today, we
              are proud to deliver EcoFuel cylinders that power kitchens, support livelihoods, and
              build a cleaner future.
            </p>
          </div>

          <div className="mt-6">
            <button className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#084E2A] text-white font-sans font-bold text-xs uppercase tracking-wider hover:bg-[#0B6B37] active:scale-[0.98] transition-all shadow-sm">
              <span>Our Journey</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Right Column: Testimonial Card */}
        <div className="rounded-[20px] bg-white border border-[#E6E6E6] p-7 md:p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
          {/* Quote Mark */}
          <div className="text-[#0B6B37] mb-4">
            <svg
              className="w-10 h-10 transform -scale-x-100 opacity-20"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
          </div>

          {/* Quote Text */}
          <blockquote className="text-xs md:text-[13px] font-medium italic text-[#084E2A] leading-relaxed font-sans">
            "We believe that the solution to plastic pollution lies in innovation, collaboration and
            responsibility."
          </blockquote>

          <div className="border-t border-[#E6E6E6]/60 my-5" />

          {/* Vertical Stacked Centered Logo */}
          <div className="flex flex-col items-center text-center">
            <svg
              viewBox="0 0 24 24"
              className="h-10 w-10 shrink-0"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2.5L20.5 14C22 16.5 20.5 20 17.5 20H6.5C3.5 20 2 16.5 3.5 14L12 2.5Z"
                stroke="#0B6B37"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M12 7C12 7 9.5 11.5 9.5 13.8C9.5 15.2 10.6 16.5 12 16.5C13.4 16.5 14.5 15.2 14.5 13.8C14.5 11.5 12 7 12 7Z"
                fill="#FFC629"
                stroke="#0B6B37"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display font-extrabold tracking-tight text-sm text-[#084E2A] mt-2 leading-none">
              AAZHYORIN
            </span>
            <span className="font-display font-semibold tracking-[0.2em] text-[9px] text-[#0B6B37] leading-none uppercase mt-0.5">
              CLEANTECH
            </span>
            <span className="text-[8px] text-[#222222]/50 mt-1 font-sans leading-none">
              Turning Waste Into Sustainable Energy
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
