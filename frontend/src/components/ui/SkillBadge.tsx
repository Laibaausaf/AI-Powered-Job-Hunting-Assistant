import React from 'react';
import { Check, Plus, Sparkles } from 'lucide-react';

interface SkillBadgeProps {
  skill: string;
  type?: 'matched' | 'missing' | 'neutral' | 'suggested';
  variant?: 'success' | 'warning' | 'info' | 'default';
  size?: 'sm' | 'md';
  onClick?: () => void;
}

export const SkillBadge: React.FC<SkillBadgeProps> = ({
  skill,
  type,
  variant,
  size = 'md',
  onClick,
}) => {
  // Normalize type/variant
  let resolvedType: 'matched' | 'missing' | 'neutral' | 'suggested' = 'neutral';
  if (type) {
    resolvedType = type;
  } else if (variant === 'success') {
    resolvedType = 'matched';
  } else if (variant === 'warning') {
    resolvedType = 'missing';
  } else if (variant === 'info') {
    resolvedType = 'suggested';
  }

  const typeConfig = {
    matched: 'bg-[#B9DED1]/30 text-[#174C45] border-[#B9DED1]/70 hover:bg-[#B9DED1]/50 font-medium',
    missing: 'bg-[#F6F4EE] text-[#171A19]/80 border-[#171A19]/15 hover:bg-white',
    suggested: 'bg-[#F4C95D]/20 text-[#171A19] border-[#F4C95D]/50 hover:bg-[#F4C95D]/35',
    neutral: 'bg-[#FAF9F5] text-[#171A19]/70 border-[#171A19]/10 hover:bg-[#F2EFE9]',
  };

  const sizeConfig = {
    sm: 'text-xs px-2 py-0.5 rounded-md gap-1',
    md: 'text-xs sm:text-sm px-2.5 py-1 rounded-lg gap-1.5 font-medium',
  };

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center border transition-colors ${onClick ? 'cursor-pointer' : ''} ${typeConfig[resolvedType]} ${sizeConfig[size]}`}
    >
      {resolvedType === 'matched' && <Check className="w-3 h-3 text-[#174C45] shrink-0 stroke-[2.5]" />}
      {resolvedType === 'missing' && <Plus className="w-3 h-3 text-[#171A19]/60 shrink-0 stroke-[2.5]" />}
      {resolvedType === 'suggested' && <Sparkles className="w-3 h-3 text-[#174C45] shrink-0" />}
      <span className="truncate">{skill}</span>
    </span>
  );
};
