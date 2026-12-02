import React from 'react';
import { Globe, Smartphone, HelpCircle } from 'lucide-react';

interface SourceBadgeProps {
  source?: string;
  className?: string;
}

export default function SourceBadge({ source, className = '' }: SourceBadgeProps) {
  const norm = (source || '').toString().trim().toUpperCase();

  if (norm === 'WEBSITE' || norm === 'WEB') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-xs ${className}`}>
        <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span>Website</span>
      </span>
    );
  }

  if (norm === 'MOBILE_APP' || norm === 'MOBILE APP' || norm === 'APP' || norm === 'MOBILE') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs ${className}`}>
        <Smartphone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>Mobile App</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200/80 ${className}`}>
      <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <span>Unknown</span>
    </span>
  );
}
