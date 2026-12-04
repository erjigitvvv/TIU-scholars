'use client';

import { useState } from 'react';

// Har bir olimga ism bo'yicha avtomatik beriladigan boy va kontrastli monogramma ranglari
const MONOGRAM_PALETTES = [
  {
    bg: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #065F46 0%, #10B981 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #5B21B6 0%, #8B5CF6 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #9A3412 0%, #F97316 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #9F1239 0%, #F43F5E 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #155E75 0%, #06B6D4 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #3730A3 0%, #6366F1 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #115E59 0%, #14B8A6 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #86198F 0%, #D946EF 100%)',
    text: '#FFFFFF',
  },
  {
    bg: 'linear-gradient(135deg, #0F294A 0%, #2563EB 100%)',
    text: '#FFFFFF',
  },
];

function stripTitles(rawName = '') {
  return String(rawName)
    .replace(/^(Prof\.|Professor|Dr\.|Dots\.|Dotsent|PhD|DSc)\s+/gi, '')
    .replace(/^(Prof\.|Professor|Dr\.|Dots\.|Dotsent)\s+/gi, '')
    .trim();
}

function getInitials(rawName = '') {
  const clean = stripTitles(rawName);
  if (!clean) return 'TI';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

function getPaletteForName(rawName = '', fallbackIndex = 0) {
  const clean = stripTitles(rawName);
  if (!clean) {
    return MONOGRAM_PALETTES[fallbackIndex % MONOGRAM_PALETTES.length];
  }
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return MONOGRAM_PALETTES[hash % MONOGRAM_PALETTES.length];
}

function getFontSizeClass(className = '') {
  if (
    className.includes('w-24') ||
    className.includes('w-28') ||
    className.includes('w-32') ||
    className.includes('w-36') ||
    className.includes('w-40')
  ) {
    return 'text-3xl sm:text-4xl';
  }
  if (className.includes('w-20')) {
    return 'text-xl';
  }
  if (className.includes('w-16') || className.includes('w-14')) {
    return 'text-lg';
  }
  if (className.includes('w-12') || className.includes('w-11') || className.includes('w-10')) {
    return 'text-sm';
  }
  return 'text-xs';
}

const SIZE_MAP = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

export default function ScholarAvatar({
  photoUrl,
  fullName = '',
  academicDegree = '',
  size,
  showDegreeBadge = false,
  index = 0,
  className = '',
}) {
  const [imgError, setImgError] = useState(false);
  const resolvedClass = className || SIZE_MAP[size] || 'w-9 h-9';
  const hasCustomRing = resolvedClass.includes('ring-');
  const deg = String(academicDegree || '').toUpperCase();
  const hasDegreeRing = deg === 'DSC' || deg === 'PHD';
  const ringClass = hasCustomRing || hasDegreeRing ? '' : 'ring-2 ring-white shadow-sm';
  const cleanName = stripTitles(fullName) || fullName;

  const degreeGradient =
    deg === 'DSC'
      ? 'bg-gradient-to-tr from-amber-500 via-fuchsia-500 to-indigo-600'
      : deg === 'PHD'
        ? 'bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400'
        : '';

  const degreeBadgeClass =
    deg === 'DSC'
      ? 'bg-gradient-to-r from-amber-500 to-purple-600 text-white'
      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white';

  const initials = getInitials(fullName);
  const palette = getPaletteForName(fullName, index);
  const fontSizeClass = getFontSizeClass(resolvedClass);

  const avatarNode =
    photoUrl && !imgError ? (
      <img
        src={photoUrl}
        alt={cleanName}
        onError={() => setImgError(true)}
        className={`${resolvedClass} rounded-full object-cover object-center shrink-0 ${ringClass} ${hasDegreeRing ? 'ring-2 ring-white dark:ring-slate-900' : ''}`}
      />
    ) : (
      <div
        title={cleanName}
        aria-label={cleanName}
        className={`${resolvedClass} rounded-full overflow-hidden ${ringClass} ${hasDegreeRing ? 'ring-2 ring-white dark:ring-slate-900' : ''} shrink-0 flex items-center justify-center select-none font-heading font-extrabold tracking-tight`}
        style={{
          background: palette.bg,
          color: palette.text,
        }}
      >
        <span className={`${fontSizeClass} leading-none drop-shadow-2xs`}>{initials}</span>
      </div>
    );

  if (!hasDegreeRing) {
    return avatarNode;
  }

  const isFill = resolvedClass.includes('w-full') || resolvedClass.includes('h-full');

  return (
    <div className={`relative inline-flex shrink-0 ${isFill ? 'w-full h-full' : ''}`}>
      <div className={`p-[3px] rounded-full shadow-sm transition-all duration-300 ${degreeGradient} ${isFill ? 'w-full h-full' : ''}`}>
        {avatarNode}
      </div>
      {showDegreeBadge && (
        <span
          className={`absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide shadow-xs border border-white dark:border-slate-900 z-10 ${degreeBadgeClass}`}
        >
          {deg === 'DSC' ? 'DSc' : 'PhD'}
        </span>
      )}
    </div>
  );
}
