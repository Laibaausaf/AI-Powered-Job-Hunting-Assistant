import React from 'react';
import { useApp } from '../../context/AppContext';
import { ClarioLogo } from '../common/ClarioLogo';
import { Button } from '../ui/Button';

export const Navbar: React.FC = () => {
  const { setCurrentScreen } = useApp();
  return <nav className="sticky top-0 z-30 bg-[#FAF9F5]/90 backdrop-blur border-b border-[#171A19]/10">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between"><ClarioLogo size="md" variant="with-tagline" />
      <div className="flex items-center gap-2"><Button variant="ghost" onClick={() => setCurrentScreen('login')}>Log in</Button><Button onClick={() => setCurrentScreen('signup')}>Create workspace</Button></div>
    </div>
  </nav>;
};
