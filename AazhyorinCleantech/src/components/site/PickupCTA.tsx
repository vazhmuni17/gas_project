import React, { useState } from "react";
import { Calendar, ArrowRight } from "lucide-react";

const CTAImage: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className = "",
}) => {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="flex w-28 h-28 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 text-[9px] font-bold text-center p-2 uppercase">
        Replace
      </div>
    );
  }

  return <img src={src} alt={alt} onError={() => setError(true)} className={className} />;
};

export const PickupCTA: React.FC = () => {
  return (
    <section className="w-full mt-20 mb-6">

      {/* Small Screen Layout Images (renders stacked at bottom, hidden on desktop) */}
      <div className="lg:hidden flex justify-center gap-8 mt-8 border-t border-[#D8E2DA]/50 pt-6">
        <CTAImage
          src="/images/about/banner-bag.png"
          alt="Green recycling bag"
          className="h-24 w-auto object-contain drop-shadow-md"
        />
        <CTAImage
          src="/images/about/banner-globe.png"
          alt="Green earth globe"
          className="h-24 w-auto object-contain drop-shadow-md"
        />
      </div>

    </section>
  );
};
