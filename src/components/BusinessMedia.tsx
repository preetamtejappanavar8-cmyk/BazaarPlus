import React, { useState } from 'react';
import {
  Car,
  Cpu,
  Dumbbell,
  GraduationCap,
  HeartPulse,
  Shirt,
  ShoppingBasket,
  Sparkles,
  Store,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import type { Business } from '../types/portal';

const CATEGORY_PALETTES: Record<string, { bg: string; accent: string; ink: string }> = {
  cat_restaurants: { bg: 'from-[#14213D] to-[#1E3A5F]', accent: '#FCA311', ink: '#FFFFFF' },
  cat_grocery: { bg: 'from-[#134E4A] to-[#0F766E]', accent: '#FCA311', ink: '#FFFFFF' },
  cat_clothing: { bg: 'from-[#1E293B] to-[#334155]', accent: '#FCA311', ink: '#FFFFFF' },
  cat_electronics: { bg: 'from-[#0F172A] to-[#1D4ED8]', accent: '#60A5FA', ink: '#FFFFFF' },
  cat_beauty: { bg: 'from-[#312E81] to-[#4338CA]', accent: '#FCD34D', ink: '#FFFFFF' },
  cat_education: { bg: 'from-[#14213D] to-[#2563EB]', accent: '#FCA311', ink: '#FFFFFF' },
  cat_healthcare: { bg: 'from-[#0C4A6E] to-[#0284C7]', accent: '#34D399', ink: '#FFFFFF' },
  cat_home_services: { bg: 'from-[#1E293B] to-[#475569]', accent: '#FCA311', ink: '#FFFFFF' },
  cat_auto: { bg: 'from-[#111827] to-[#1F2937]', accent: '#3B82F6', ink: '#FFFFFF' },
  cat_fitness: { bg: 'from-[#14532D] to-[#15803D]', accent: '#FCA311', ink: '#FFFFFF' },
  cat_other: { bg: 'from-[#14213D] to-[#334155]', accent: '#FCA311', ink: '#FFFFFF' },
};

export function CategoryIcon({
  iconName,
  className = 'w-5 h-5',
}: {
  iconName?: string;
  className?: string;
}) {
  switch (iconName) {
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} />;
    case 'ShoppingBasket':
      return <ShoppingBasket className={className} />;
    case 'Shirt':
      return <Shirt className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'Wrench':
      return <Wrench className={className} />;
    case 'Car':
      return <Car className={className} />;
    case 'Dumbbell':
      return <Dumbbell className={className} />;
    default:
      return <Store className={className} />;
  }
}

export function BusinessVisual({
  business,
  className = 'h-48 w-full',
}: {
  business: Business;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = CATEGORY_PALETTES[business.categoryId] || CATEGORY_PALETTES.cat_other;

  if (business.coverUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={business.coverUrl}
          alt={business.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} flex flex-col justify-between p-5 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 120"
        className="absolute right-0 bottom-0 w-44 h-28 opacity-15 pointer-events-none"
      >
        <circle cx="150" cy="70" r="56" fill="none" stroke="white" strokeWidth="1.5" />
        <circle cx="150" cy="70" r="34" fill="none" stroke="white" strokeWidth="1.5" />
        <path d="M20 110 L190 110" stroke="white" strokeWidth="1.2" />
      </svg>
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs tracking-wider text-white/75">{business.city}</span>
        <span
          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
          style={{ backgroundColor: palette.accent, color: '#14213D' }}
        >
          {initials}
        </span>
      </div>
      <div>
        <p className="font-display text-lg font-semibold text-white leading-snug line-clamp-2">
          {business.name}
        </p>
        <p className="text-xs text-white/75 mt-1 truncate">{business.categoryName}</p>
      </div>
    </div>
  );
}

export function BusinessMonogram({
  name,
  categoryId,
  size = 'md',
}: {
  name: string;
  categoryId: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const palette = CATEGORY_PALETTES[categoryId] || CATEGORY_PALETTES.cat_other;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const sizeClass =
    size === 'lg' ? 'w-16 h-16 text-lg' : size === 'sm' ? 'w-9 h-9 text-xs' : 'w-12 h-12 text-sm';

  return (
    <div
      className={`${sizeClass} rounded-xl bg-gradient-to-br ${palette.bg} text-white font-display font-bold flex items-center justify-center shrink-0 border border-white/20 shadow-sm`}
    >
      {initials || 'BP'}
    </div>
  );
}
