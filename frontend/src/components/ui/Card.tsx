import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'flat' | 'highlight' | 'warm' | 'subtle';
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  hoverEffect = false,
  className = '',
  ...props
}) => {
  const baseClasses = 'rounded-2xl transition-all duration-200';

  const variantClasses = {
    default: 'bg-white border border-[#171A19]/10 shadow-2xs',
    flat: 'bg-[#F6F4EE] border border-[#171A19]/10',
    highlight: 'bg-white border border-[#174C45]/30 shadow-xs ring-1 ring-[#174C45]/10',
    warm: 'bg-[#FAF9F5] border border-[#171A19]/10 shadow-2xs',
    subtle: 'bg-white/90 backdrop-blur-xs border border-[#171A19]/10',
  };

  const hoverClasses = hoverEffect
    ? 'hover:-translate-y-0.5 hover:shadow-md hover:border-[#171A19]/25'
    : '';

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
