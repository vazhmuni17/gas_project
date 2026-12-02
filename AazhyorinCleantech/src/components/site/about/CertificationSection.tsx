import React, { useState } from "react";

const CertBadge: React.FC<{ src: string; title: string }> = ({ src, title }) => {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 text-[8px] flex items-center justify-center text-center p-1.5 font-bold uppercase leading-tight">
        Replace
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      onError={() => setError(true)}
      className="w-12 h-12 object-contain group-hover:scale-105 transition-transform duration-300"
    />
  );
};

interface CertItem {
  src: string;
  title: string;
  sub: string;
}

export const CertificationSection: React.FC = () => {
  const certs: CertItem[] = [
    {
      src: "/images/certifications/iso9001.png",
      title: "ISO 9001:2015",
      sub: "Quality Management",
    },
    {
      src: "/images/certifications/iso14001.png",
      title: "ISO 14001:2015",
      sub: "Environmental Management",
    },
    {
      src: "/images/certifications/iso45001.png",
      title: "ISO 45001:2018",
      sub: "Occupational Health & Safety",
    },
    { src: "/images/certifications/bis.png", title: "BIS Certified", sub: "EcoFuel Cylinders" },
    {
      src: "/images/certifications/pcb.png",
      title: "Pollution Control Board",
      sub: "Authorized Agency",
    },
    {
      src: "/images/certifications/startup-india.png",
      title: "Startup India",
      sub: "Registered Startup",
    },
    { src: "/images/certifications/msme.png", title: "MSME", sub: "Registered Micro Enterprise" },
  ];

  return (
    <section className="w-full mt-24">
      {/* Title */}
      <div className="flex flex-col items-center mb-10 text-center">
        <div className="h-[2px] w-12 bg-[#0B6B37]/30 mb-3" />
        <h2 className="font-condensed font-extrabold text-2xl md:text-3xl text-[#084E2A] uppercase tracking-wider">
          Certifications & Accreditations
        </h2>
      </div>

      {/* Main Container */}
      <div className="rounded-[20px] bg-white border border-[#E6E6E6] p-6 md:p-8 shadow-sm hover:shadow-md transition-shadow duration-300">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-6 text-center items-start">
          {certs.map((cert) => {
            return (
              <div key={cert.title} className="flex flex-col items-center group">
                <div className="mb-3.5 group-hover:scale-105 transition-transform duration-300">
                  <CertBadge src={cert.src} title={cert.title} />
                </div>
                <h4 className="text-[11px] font-bold text-[#084E2A] uppercase leading-tight font-sans">
                  {cert.title}
                </h4>
                <p className="text-[9px] text-[#222222]/60 mt-1 font-sans leading-tight px-1">
                  {cert.sub}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
