import React, { useState } from "react";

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

const LinkedInIcon: React.FC = () => (
  <svg className="w-4 h-4 text-[#0B6B37]" fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const ProfileAvatar: React.FC<{ src: string; name: string }> = ({ src, name }) => {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="w-full h-full rounded-full border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 text-[8px] flex items-center justify-center text-center p-1.5 font-bold uppercase leading-tight">
        Replace {name.split(" ")[0]}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setError(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 rounded-full"
    />
  );
};

interface Leader {
  name: string;
  role: string;
  description: string;
  src: string;
}

export const LeadershipTeam: React.FC = () => {
  const leaders: Leader[] = [
    {
      name: "Aravindhan S.",
      role: "Founder & CEO",
      description:
        "Visionary leader with expertise in clean energy innovation and sustainable business models.",
      src: "/images/team/founder.jpg",
    },
    {
      name: "Karthik M.",
      role: "CTO",
      description:
        "Technology expert driving innovation in waste-to-energy conversion and fuel production.",
      src: "/images/team/cto.jpg",
    },
    {
      name: "Priya R.",
      role: "COO",
      description:
        "Operations leader ensuring efficient collection, production and distribution networks.",
      src: "/images/team/coo.jpg",
    },
    {
      name: "Vignesh P.",
      role: "Head - Partnerships",
      description:
        "Building strong partnerships and networks for growth and impact across communities.",
      src: "/images/team/partnership.jpg",
    },
    {
      name: "Suresh Kumar",
      role: "Operations Lead",
      description:
        "Managing ground-level logistics and collections network for seamless execution.",
      src: "/images/team/operations.jpg",
    },
  ];

  return (
    <section className="w-full mt-24">
      {/* Title */}
      <div className="flex items-center justify-center gap-4 mb-12">
        <LeafIcon />
        <h2 className="font-condensed font-extrabold text-2xl md:text-3xl text-[#084E2A] uppercase tracking-wider text-center">
          Leadership Team
        </h2>
        <LeafIcon flip />
      </div>

      {/* Grid of Profile Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 items-stretch">
        {leaders.map((leader) => (
          <div
            key={leader.name}
            className="rounded-[20px] bg-white border border-[#E6E6E6] p-6 shadow-sm flex flex-col justify-between items-center text-center hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 group"
          >
            <div className="flex flex-col items-center">
              {/* Circular Avatar Container */}
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#0B6B37]/15 p-1 mb-4 group-hover:scale-105 transition-transform duration-300">
                <div className="w-full h-full rounded-full overflow-hidden">
                  <ProfileAvatar src={leader.src} name={leader.name} />
                </div>
              </div>

              {/* Name */}
              <h3 className="font-sans font-bold text-sm text-[#222222] leading-tight">
                {leader.name}
              </h3>

              {/* Role */}
              <span className="text-[10px] font-bold text-[#0B6B37] uppercase tracking-wider mt-1 block">
                {leader.role}
              </span>

              {/* Description */}
              <p className="text-[11px] text-[#222222]/70 leading-normal font-sans mt-3.5 px-1">
                {leader.description}
              </p>
            </div>

            {/* LinkedIn Button */}
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 w-8 h-8 rounded-full bg-[#EEF8EE] flex items-center justify-center hover:bg-[#0B6B37] hover:text-white text-[#0B6B37] transition-all active:scale-90"
            >
              <LinkedInIcon />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
};
