import React, { useState } from 'react';

// Seed data inside charts for standalone robustness
const REVENUE_BY_MONTH = [
  { label: 'Jan', value: 850000 },
  { label: 'Feb', value: 980000 },
  { label: 'Mar', value: 1250000 },
  { label: 'Apr', value: 1100000 },
  { label: 'May', value: 1450000 },
  { label: 'Jun', value: 1900000 },
  { label: 'Jul', value: 2450000 }
];

const DAILY_COLLECTIONS = [
  { label: 'Mon', value: 45000 },
  { label: 'Tue', value: 68000 },
  { label: 'Wed', value: 52000 },
  { label: 'Thu', value: 91000 },
  { label: 'Fri', value: 120000 },
  { label: 'Sat', value: 85000 },
  { label: 'Sun', value: 39000 }
];

const PAYMENT_METHODS = [
  { name: 'UPI', value: 45, color: '#16A34A' },         // Green-600
  { name: 'Cards', value: 25, color: '#3B82F6' },       // Blue-500
  { name: 'NetBanking', value: 15, color: '#F59E0B' },  // Amber-500
  { name: 'Wallet', value: 10, color: '#8B5CF6' },      // Purple-500
  { name: 'COD / Other', value: 5, color: '#64748B' }   // Slate-500
];

const COLLECTION_TRENDS = [
  { label: 'Wk 1', successRate: 98, collection: 580000 },
  { label: 'Wk 2', successRate: 95, collection: 620000 },
  { label: 'Wk 3', successRate: 97, collection: 710000 },
  { label: 'Wk 4', successRate: 99, collection: 540000 }
];

export default function CustomSvgCharts() {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [hoveredPie, setHoveredPie] = useState<number | null>(null);
  const [timeframe, setTimeframe] = useState<'Monthly' | 'Daily'>('Monthly');

  // Calculations for Monthly/Daily Bar Chart
  const activeBarData = timeframe === 'Monthly' ? REVENUE_BY_MONTH : DAILY_COLLECTIONS;
  const maxValue = Math.max(...activeBarData.map(d => d.value));

  // Calculations for Donut Pie
  let accumulatedPercent = 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Bar Chart: Revenue Trends */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-sm">Revenue Collection Trends</h4>
            <p className="text-[10px] text-slate-400">Track billing volume across clean LPG models</p>
          </div>
          
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setTimeframe('Monthly')}
              className={`px-2.5 py-1 text-[9px] font-bold rounded-md transition-all cursor-pointer ${
                timeframe === 'Monthly' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setTimeframe('Daily')}
              className={`px-2.5 py-1 text-[9px] font-bold rounded-md transition-all cursor-pointer ${
                timeframe === 'Daily' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Weekly
            </button>
          </div>
        </div>

        {/* Custom SVG Bar Chart */}
        <div className="h-44 flex items-end justify-between gap-2.5 pt-6 px-1 relative">
          
          {/* Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6 text-[8px] text-slate-300 font-mono">
            <div className="border-b border-dashed border-slate-100 w-full pt-1 text-right">Max: ₹{maxValue.toLocaleString()}</div>
            <div className="border-b border-dashed border-slate-100 w-full pt-1"></div>
            <div className="border-b border-dashed border-slate-100 w-full pt-1"></div>
          </div>

          {activeBarData.map((d, idx) => {
            const heightPercent = maxValue > 0 ? (d.value / maxValue) * 100 : 0;
            const isHovered = hoveredBar === idx;

            return (
              <div 
                key={d.label} 
                className="flex-1 flex flex-col items-center group relative z-10 h-full justify-end cursor-pointer"
                onMouseEnter={() => setHoveredBar(idx)}
                onMouseLeave={() => setHoveredBar(null)}
              >
                {/* Tooltip Overlay */}
                {isHovered && (
                  <div className="absolute bottom-full mb-1.5 bg-slate-800 text-white text-[9px] font-mono px-2 py-1 rounded-md shadow-md z-20 pointer-events-none whitespace-nowrap">
                    ₹{d.value.toLocaleString()}
                  </div>
                )}

                {/* Vertical Bar */}
                <div 
                  className={`w-full rounded-t-lg transition-all duration-300 ${
                    isHovered 
                      ? 'bg-[#16A34A] shadow-md shadow-[#16A34A]/20 scale-x-105' 
                      : 'bg-[#16A34A]/80 hover:bg-[#16A34A]'
                  }`}
                  style={{ height: `${heightPercent * 0.85}%` }}
                ></div>

                {/* Label */}
                <span className="text-[9px] font-bold text-slate-400 mt-2 font-mono group-hover:text-slate-800 transition-colors">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Donut Chart: Payment Methods */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div>
          <h4 className="font-bold text-slate-800 text-sm">Payment Methods Breakdown</h4>
          <p className="text-[10px] text-slate-400">Share of volume per payment channel</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 h-44">
          {/* Custom SVG Donut Component */}
          <div className="relative h-28 w-28 shrink-0">
            <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F1F5F9" strokeWidth="3.2"/>
              
              {PAYMENT_METHODS.map((method, idx) => {
                const strokeDash = `${method.value} ${100 - method.value}`;
                const strokeOffset = 100 - accumulatedPercent;
                accumulatedPercent += method.value;
                const isHovered = hoveredPie === idx;

                return (
                  <circle
                    key={method.name}
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke={method.color}
                    strokeWidth={isHovered ? "4" : "3.2"}
                    strokeDasharray={strokeDash}
                    strokeDashoffset={strokeOffset}
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredPie(idx)}
                    onMouseLeave={() => setHoveredPie(null)}
                  />
                );
              })}
            </svg>

            {/* Absolute Center Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-[9px] text-slate-400 uppercase font-bold">Channel</span>
              <span className="text-xs font-black text-slate-700">
                {hoveredPie !== null ? PAYMENT_METHODS[hoveredPie].name : 'All'}
              </span>
              <span className="text-[9px] font-mono font-bold text-[#16A34A]">
                {hoveredPie !== null ? `${PAYMENT_METHODS[hoveredPie].value}%` : '100%'}
              </span>
            </div>
          </div>

          {/* Legend Details */}
          <div className="space-y-1 w-full sm:w-auto">
            {PAYMENT_METHODS.map((method, idx) => (
              <div 
                key={method.name}
                className={`flex items-center gap-2 p-1 rounded-lg transition-all text-[9px] cursor-pointer ${
                  hoveredPie === idx ? 'bg-slate-50 font-bold' : ''
                }`}
                onMouseEnter={() => setHoveredPie(idx)}
                onMouseLeave={() => setHoveredPie(null)}
              >
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: method.color }}></div>
                <span className="text-slate-600 truncate max-w-[80px]">{method.name}</span>
                <span className="text-slate-400 font-mono ml-auto">{method.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Smooth Area Polyline: Collection Timeline */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div>
          <h4 className="font-bold text-slate-800 text-sm">Collection & Settlement Trends</h4>
          <p className="text-[10px] text-slate-400">Weekly settlement health index</p>
        </div>

        {/* Smooth SVG Area Line */}
        <div className="h-44 flex flex-col justify-between pt-4">
          <div className="relative h-28 w-full border-b border-slate-100">
            <svg viewBox="0 0 100 30" className="h-full w-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16A34A" stopOpacity="0.25"/>
                  <stop offset="100%" stopColor="#16A34A" stopOpacity="0"/>
                </linearGradient>
              </defs>

              {/* Area path */}
              <path 
                d="M 5,22 Q 33,18 45,11 T 85,6 L 85,30 L 5,30 Z" 
                fill="url(#areaGrad)"
                className="transition-all duration-1000"
              />

              {/* Line path */}
              <path 
                d="M 5,22 Q 33,18 45,11 T 85,6" 
                fill="none" 
                stroke="#16A34A" 
                strokeWidth="1.5"
                strokeLinecap="round"
                className="transition-all duration-1000"
              />

              {/* Interactive nodes */}
              <circle cx="5" cy="22" r="1.5" fill="#16A34A" className="animate-ping"/>
              <circle cx="5" cy="22" r="1.2" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1"/>
              
              <circle cx="45" cy="11" r="1.2" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1"/>
              <circle cx="85" cy="6" r="1.2" fill="#FFFFFF" stroke="#16A34A" strokeWidth="1"/>
            </svg>

            {/* Custom overlay stats overlay */}
            <div className="absolute top-2 right-2 bg-green-50/50 px-2 py-1 rounded border border-green-100 text-[9px] font-bold text-[#16A34A] font-mono">
              Avg Clear: 97.4%
            </div>
          </div>

          {/* Timeline labels */}
          <div className="flex justify-between px-1 text-[9px] text-slate-400 font-bold font-mono">
            {COLLECTION_TRENDS.map((t) => (
              <div key={t.label} className="text-center">
                <span className="block text-slate-600">{t.label}</span>
                <span className="text-[8px] text-emerald-600 font-medium">₹{(t.collection / 1000).toFixed(0)}k</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
