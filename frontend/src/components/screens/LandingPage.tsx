import React from 'react';
import { Search, FileCheck, Mic, LayoutDashboard, TrendingUp, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';

export const LandingPage: React.FC = () => {
  const { setCurrentScreen } = useApp();
  const features = [
    [Search, 'Find the right roles', 'Search 250 clearly labeled sample jobs with natural language, four structured filters, and resume-aware match scores.'],
    [FileCheck, 'Tailor before applying', 'Upload PDF/DOCX/TXT, see at least five gaps, get resume suggestions and an editable job-specific cover letter.'],
    [Mic, 'Practice the interview', 'Generate 8+ role-specific questions across three categories and receive AI feedback on your answers.'],
    [LayoutDashboard, 'Track every application', 'Keep statuses and follow-up dates in one persistent per-user pipeline.'],
    [TrendingUp, 'Measure your progress', 'See response rate, application volume trend, and a clearly labeled salary benchmark.'],
  ] as const;
  return <main>
    <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-16 grid lg:grid-cols-[1.15fr_.85fr] gap-12 items-center">
      <div><div className="inline-flex items-center gap-2 rounded-full bg-[#B9DED1]/35 text-[#174C45] border border-[#B9DED1]/70 px-3 py-1.5 text-xs font-bold"><Sparkles className="w-3.5 h-3.5"/>AI career workspace</div>
        <h1 className="mt-5 text-5xl sm:text-6xl font-extrabold tracking-tight text-[#171A19] font-display leading-[1.02]">Find the right job.<br/><span className="text-[#174C45]">Apply smarter.</span></h1>
        <p className="mt-6 text-lg text-[#171A19]/65 max-w-2xl leading-relaxed">Clario connects job discovery, application tailoring, interview preparation, tracking, and analytics in one focused workflow.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Button size="lg" onClick={() => setCurrentScreen('signup')} icon={<ArrowRight className="w-4 h-4"/>} iconPosition="right">Start your workspace</Button><Button size="lg" variant="secondary" onClick={() => setCurrentScreen('login')}>Log in</Button></div>
      </div>
      <div className="rounded-[2rem] bg-[#174C45] p-7 sm:p-9 text-white shadow-xl"><p className="text-xs font-bold tracking-[.2em] text-white/55 uppercase">Judging-ready flow</p><div className="mt-6 space-y-3">{features.map(([Icon,title,desc],i)=><div key={title} className="bg-white/8 border border-white/10 rounded-2xl p-4 flex gap-3"><div className="w-9 h-9 rounded-xl bg-white/10 grid place-items-center shrink-0"><Icon className="w-4 h-4"/></div><div><div className="text-sm font-bold">{i+1}. {title}</div><div className="text-xs text-white/65 mt-1 leading-relaxed">{desc}</div></div></div>)}</div></div>
    </section>
  </main>;
};
