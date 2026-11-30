import React from 'react';
import { Menu, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const labels: Record<string, string> = {
  dashboard: 'Dashboard', 'find-jobs': 'Find Jobs', 'saved-jobs': 'Saved Jobs', 'job-details': 'Job Details',
  'application-assistant': 'Application Assistant', 'interview-prep': 'Interview Prep', applications: 'Applications', insights: 'Insights', profile: 'Profile & Resume'
};

export const AppHeader: React.FC<{ onToggleMobileSidebar: () => void }> = ({ onToggleMobileSidebar }) => {
  const { currentScreen } = useApp();
  return <header className="sticky top-0 z-20 h-16 bg-[#FAF9F5]/90 backdrop-blur border-b border-[#171A19]/10 flex items-center justify-between px-4 sm:px-6 lg:px-8">
    <div className="flex items-center gap-3"><button onClick={onToggleMobileSidebar} className="lg:hidden p-2 rounded-xl hover:bg-white"><Menu className="w-5 h-5" /></button><h1 className="text-lg font-bold font-display text-[#171A19]">{labels[currentScreen] || 'Clario'}</h1></div>
    <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#174C45] bg-[#B9DED1]/30 border border-[#B9DED1]/60 rounded-full px-3 py-1.5"><ShieldCheck className="w-3.5 h-3.5" />Private workspace</div>
  </header>;
};
