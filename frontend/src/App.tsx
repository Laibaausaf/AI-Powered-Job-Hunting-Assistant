import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { AppHeader } from './components/layout/AppHeader';
import { ToastContainer } from './components/ui/ToastContainer';
import { LandingPage } from './components/screens/LandingPage';
import { AuthView } from './components/screens/AuthView';
import { DashboardView } from './components/screens/DashboardView';
import { FindJobsView } from './components/screens/FindJobsView';
import { SavedJobsView } from './components/screens/SavedJobsView';
import { JobDetailsView } from './components/screens/JobDetailsView';
import { ApplicationAssistantView } from './components/screens/ApplicationAssistantView';
import { InterviewPrepView } from './components/screens/InterviewPrepView';
import { ApplicationTrackerView } from './components/screens/ApplicationTrackerView';
import { InsightsView } from './components/screens/InsightsView';
import { ProfileView } from './components/screens/ProfileView';
import { CareerAssistantView } from './components/screens/CareerAssistantView';

const MainAppContent: React.FC = () => {
  const { currentScreen, isAuthenticated, authLoading } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (authLoading) return <div className="min-h-screen bg-[#FAF9F5] grid place-items-center text-[#174C45] font-semibold">Loading your workspace…</div>;
  if (currentScreen === 'landing' && !isAuthenticated) return <div className="min-h-screen bg-[#FAF9F5]"><Navbar /><LandingPage /><ToastContainer /></div>;
  if ((currentScreen === 'login' || currentScreen === 'signup') && !isAuthenticated) return <div className="min-h-screen bg-[#FAF9F5]"><AuthView mode={currentScreen} /><ToastContainer /></div>;
  if (!isAuthenticated) return <div className="min-h-screen bg-[#FAF9F5]"><Navbar /><LandingPage /><ToastContainer /></div>;

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-stone-800 flex">
      {mobileSidebarOpen && <div onClick={() => setMobileSidebarOpen(false)} className="fixed inset-0 bg-stone-900/40 z-30 lg:hidden backdrop-blur-xs" />}
      <Sidebar mobileOpen={mobileSidebarOpen} setMobileOpen={setMobileSidebarOpen} />
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <AppHeader onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentScreen === 'dashboard' && <DashboardView />}
          {currentScreen === 'find-jobs' && <FindJobsView />}
          {currentScreen === 'saved-jobs' && <SavedJobsView />}
          {currentScreen === 'job-details' && <JobDetailsView />}
          {currentScreen === 'application-assistant' && <ApplicationAssistantView />}
          {currentScreen === 'interview-prep' && <InterviewPrepView />}
          {currentScreen === 'applications' && <ApplicationTrackerView />}
          {currentScreen === 'insights' && <InsightsView />}
          {currentScreen === 'profile' && <ProfileView />}
          {currentScreen === 'assistant' && <CareerAssistantView />}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};

export default function App() { return <AppProvider><MainAppContent /></AppProvider>; }
