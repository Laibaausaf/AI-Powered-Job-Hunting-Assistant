import React from 'react';
import { ApplicationStatus } from '../../types';

interface StatusBadgeProps {
  status: ApplicationStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
}) => {
  const statusStyles: Record<ApplicationStatus, { bg: string; dot: string }> = {
    Saved: {
      bg: 'bg-[#FAF9F5] text-[#171A19]/70 border-[#171A19]/12',
      dot: 'bg-[#171A19]/40',
    },
    Applied: {
      bg: 'bg-[#F6F4EE] text-[#174C45] border-[#174C45]/20 font-medium',
      dot: 'bg-[#174C45]',
    },
    Interviewing: {
      bg: 'bg-[#F4C95D]/20 text-[#171A19] border-[#F4C95D]/50 font-semibold',
      dot: 'bg-[#174C45] animate-pulse',
    },
    Offer: {
      bg: 'bg-[#B9DED1]/40 text-[#174C45] border-[#B9DED1]/70 font-bold',
      dot: 'bg-[#174C45]',
    },
    Rejected: {
      bg: 'bg-[#FAF9F5] text-[#171A19]/50 border-[#171A19]/10 line-through decoration-[#171A19]/25',
      dot: 'bg-[#171A19]/30',
    },
    Closed: {
      bg: 'bg-[#F6F4EE] text-[#171A19]/55 border-[#171A19]/10',
      dot: 'bg-[#171A19]/35',
    },
  };

  const current = statusStyles[status] || statusStyles.Applied;

  const sizeConfig = {
    sm: 'text-xs px-2 py-0.5 rounded-md gap-1.5 font-medium',
    md: 'text-xs sm:text-sm px-2.5 py-1 rounded-lg gap-2 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center border tracking-tight shrink-0 select-none ${current.bg} ${sizeConfig[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dot}`} />
      <span>{status}</span>
    </span>
  );
};
