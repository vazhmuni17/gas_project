import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Shield, Handshake } from "lucide-react";

const CTAImage: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className = "",
}) => {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="flex w-24 h-24 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 text-[9px] font-bold text-center p-2 uppercase leading-tight">
        Replace with Image
      </div>
    );
  }

  return <img src={src} alt={alt} onError={() => setError(true)} className={className} />;
};

const LeafAccent: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    className={`w-28 h-28 text-[#0B6B37]/15 pointer-events-none absolute ${
      flip
        ? "right-[-20px] bottom-[-20px] transform -scale-x-100 rotate-[45deg]"
        : "left-[-20px] top-[-20px] rotate-[225deg]"
    }`}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 3c-1.2 3-3 5.5-6 7 2.5 1.5 5 2.5 6 5.5 1-3 3.5-4 6-5.5-3-1.5-4.8-4-6-7z" />
  </svg>
);

export const AboutCTA: React.FC = () => {
  return (
    <section className="w-full mt-24 mb-6">
      <div className="relative rounded-[20px] bg-gradient-to-r from-[#EEF8EE] via-[#EEF8EE]/90 to-[#EEF8EE] border border-[#D8E2DA] overflow-hidden p-8 md:p-12 shadow-sm hover:shadow-md transition-shadow duration-300">
        {/* Background Decorative Leaves */}
        <LeafAccent />
        <LeafAccent flip />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] items-center gap-8 text-center lg:text-left">
          {/* Left: Sprout Illustration */}
          <div className="flex justify-center">
            <CTAImage
              src="/images/banners/about-cta.png"
              alt="Young green plants growing"
              className="w-24 h-24 object-contain hover:scale-105 transition-transform duration-300 drop-shadow-sm"
            />
          </div>

          {/* Center: Title & Subtitle */}
          <div className="flex flex-col justify-center max-w-[620px] mx-auto lg:mx-0">
            <h2 className="font-condensed font-extrabold text-2xl md:text-[28px] leading-[1.15] tracking-tight text-[#084E2A] uppercase">
              Together, Let's Build a Cleaner,
              <br />
              Greener and Sustainable Future.
            </h2>
            <p className="text-xs text-[#222222]/70 font-sans mt-2.5">Be a part of our mission.</p>
          </div>

          {/* Right: Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto justify-center">
            {/* Book Cylinder Button (Yellow) */}
            <Link
              to="/ecofuel-cylinders"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#FFC629] text-[#123D27] font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-lg shadow-sm hover:bg-[#ffd14d] active:scale-[0.98] transition-all h-[46px]"
            >
              <Shield className="w-4 h-4" strokeWidth={2.5} />
              <span>Book a Cylinder</span>
            </Link>

            {/* Partner with us Button (Outline Green) */}
            <Link
              to="/partner"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white border border-[#0B6B37] text-[#0B6B37] font-sans font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-lg hover:bg-[#0B6B37]/5 active:scale-[0.98] transition-all h-[46px]"
            >
              <Handshake className="w-4 h-4" strokeWidth={2.2} />
              <span>Partner With Us</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
