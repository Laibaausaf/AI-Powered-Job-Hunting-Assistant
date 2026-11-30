import React from 'react';
import { LayoutDashboard, Search, Bookmark, FileCheck, Mic, TrendingUp, User, LogOut, Sparkles } from 'lucide-react';
import { ScreenType } from '../../types';
import { useApp } from '../../context/AppContext';
import { ClarioLogo } from '../common/ClarioLogo';

export const Sidebar: React.FC<{ mobileOpen?: boolean; setMobileOpen?: (open: boolean) => void }> = ({ mobileOpen, setMobileOpen }) => {
  const { currentScreen, setCurrentScreen, applications, logout, profile } = useApp();
  const savedCount = applications.filter((a) => a.status === 'Saved').length;
  const items: { id: ScreenType; label: string; icon: any; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'find-jobs', label: 'Find Jobs', icon: Search },
    { id: 'saved-jobs', label: 'Saved Jobs', icon: Bookmark, badge: String(savedCount) },
    { id: 'application-assistant', label: 'Application Assistant', icon: Sparkles },
    { id: 'assistant', label: 'Career Assistant', icon: Sparkles },
    { id: 'interview-prep', label: 'Interview Prep', icon: Mic },
    { id: 'applications', label: 'Applications', icon: FileCheck, badge: String(applications.length) },
    { id: 'insights', label: 'Insights', icon: TrendingUp },
    { id: 'profile', label: 'Profile & Resume', icon: User },
  ];
  const go = (id: ScreenType) => { setCurrentScreen(id); setMobileOpen?.(false); };
  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#171A19]/10 flex flex-col transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
      <div className="p-5 flex-1 overflow-y-auto">
        <button onClick={() => go('dashboard')} className="w-full text-left pb-5 border-b border-[#171A19]/10"><ClarioLogo size="md" variant="with-tagline" /></button>
        <div className="mt-5 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold tracking-widest text-[#171A19]/40 uppercase font-mono">WORKSPACE</div>
          {items.map((item) => {
            const Icon = item.icon;
            const active = currentScreen === item.id;
            return <button key={item.id} onClick={() => go(item.id)} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all ${active ? 'bg-[#174C45]/10 text-[#174C45] font-semibold' : 'text-[#171A19]/70 hover:bg-[#FAF9F5]'}`}>
              <span className="flex items-center gap-2.5"><Icon className="w-4 h-4" />{item.label}</span>
              {item.badge && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F6F4EE] border border-[#171A19]/10">{item.badge}</span>}
            </button>;
          })}
        </div>
      </div>
      <div className="p-4 border-t border-[#171A19]/10">
        <div className="px-3 pb-3 text-xs text-[#171A19]/60 truncate">{profile?.full_name || profile?.email}</div>
        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#171A19]/70 hover:bg-[#FAF9F5]"><LogOut className="w-4 h-4" />Sign out</button>
      </div>
    </aside>
  );
};
