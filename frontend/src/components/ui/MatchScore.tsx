import React from 'react';
import { Sparkles } from 'lucide-react';

interface MatchScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  showSparkle?: boolean;
}

export const MatchScore: React.FC<MatchScoreProps> = ({
  score,
  size = 'md',
  showLabel = true,
  showSparkle = true,
}) => {
  // Score styling logic with Clario's premium teal/mint/gold theme
  let badgeColor = 'bg-[#B9DED1]/30 text-[#174C45] border-[#B9DED1]/60';

  if (score >= 90) {
    badgeColor = 'bg-[#B9DED1]/35 text-[#174C45] border-[#B9DED1]/70 font-extrabold';
  } else if (score >= 80) {
    badgeColor = 'bg-[#174C45]/10 text-[#174C45] border-[#174C45]/25 font-bold';
  } else if (score >= 70) {
    badgeColor = 'bg-[#F6F4EE] text-[#171A19] border-[#171A19]/15 font-semibold';
  } else {
    badgeColor = 'bg-[#FAF9F5] text-[#171A19]/60 border-[#171A19]/10';
  }

  const sizeConfig = {
    sm: 'text-xs px-2 py-0.5 gap-1 font-semibold rounded-md border',
    md: 'text-xs sm:text-sm px-2.5 py-1 gap-1.5 font-bold rounded-lg border',
    lg: 'text-sm sm:text-base px-3.5 py-1.5 gap-2 font-extrabold rounded-xl border',
  };

  return (
    <span
      className={`inline-flex items-center tracking-tight shadow-2xs select-none ${badgeColor} ${sizeConfig[size]}`}
    >
      {showSparkle && (
        <Sparkles className={size === 'lg' ? 'w-4 h-4 text-[#174C45]' : 'w-3.5 h-3.5 text-[#174C45]'} />
      )}
      <span className="tabular-nums">{score}%</span>
      {showLabel && <span className="font-medium text-[#171A19]/60 ml-0.5">Match</span>}
    </span>
  );
};
