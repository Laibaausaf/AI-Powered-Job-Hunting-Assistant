import React from 'react';

interface ClarioLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'mark-only' | 'icon-tile' | 'with-tagline';
  theme?: 'light' | 'dark';
  className?: string;
}

export const ClarioMark: React.FC<{ size?: number; mode?: 'default' | 'inverted'; className?: string }> = ({
  size = 36,
  mode = 'default',
  className = '',
}) => {
  // mode === 'inverted' is used inside dark teal tiles (top arc is white, bottom is mint, star is gold)
  const topColor = mode === 'inverted' ? '#FFFFFF' : '#0F3D36';
  const bottomColor = mode === 'inverted' ? '#72BF9E' : '#65B891';
  const starColor = '#F4C95D';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="Clario Logo Mark"
    >
      {/* Top Arc (Deep Teal in light mode, White in inverted mode) */}
      <path
        d="M 74 31.5 A 33 33 0 0 0 13 50"
        stroke={topColor}
        strokeWidth="14"
        strokeLinecap="butt"
      />
      {/* Bottom Arc (Soft Mint Green) */}
      <path
        d="M 13 50 A 33 33 0 0 0 74 68.5"
        stroke={bottomColor}
        strokeWidth="14"
        strokeLinecap="butt"
      />
      {/* Golden Clarity Sparkle Star (Center-right of the "C" opening) */}
      <path
        d="M 73 38 C 73 45.5 68 50 60.5 50 C 68 50 73 54.5 73 62 C 73 54.5 78 50 85.5 50 C 78 50 73 45.5 73 38 Z"
        fill={starColor}
      />
    </svg>
  );
};

export const ClarioIconTile: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => {
  return (
    <div
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.26) }}
      className={`bg-[#0F3D36] flex items-center justify-center shadow-clario-sm shrink-0 ${className}`}
    >
      <ClarioMark size={Math.round(size * 0.72)} mode="inverted" />
    </div>
  );
};

export const ClarioLogo: React.FC<ClarioLogoProps> = ({
  size = 'md',
  variant = 'full',
  theme = 'light',
  className = '',
}) => {
  const markSizes = {
    sm: 26,
    md: 34,
    lg: 42,
    xl: 54,
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  const taglineSizes = {
    sm: 'text-[9.5px]',
    md: 'text-[11.5px]',
    lg: 'text-[13px]',
    xl: 'text-[15px]',
  };

  const markSize = markSizes[size];
  const textColor = theme === 'dark' ? 'text-white' : 'text-[#0F3D36]';

  if (variant === 'icon-tile') {
    return <ClarioIconTile size={markSize + 6} className={className} />;
  }

  if (variant === 'mark-only') {
    return <ClarioMark size={markSize} mode={theme === 'dark' ? 'inverted' : 'default'} className={className} />;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <ClarioMark size={markSize} mode={theme === 'dark' ? 'inverted' : 'default'} />
      <div className="flex flex-col justify-center">
        <span
          className={`font-extrabold tracking-tight font-display leading-none ${textSizes[size]} ${textColor}`}
        >
          Clario
        </span>
        {variant === 'with-tagline' && (
          <span className={`mt-1 font-medium tracking-tight leading-none ${taglineSizes[size]}`}>
            <span className="text-[#4EA382] font-semibold">Clarity</span>{' '}
            <span className={theme === 'dark' ? 'text-stone-300' : 'text-[#17201D]/75'}>
              for your career.
            </span>
          </span>
        )}
      </div>
    </div>
  );
};
