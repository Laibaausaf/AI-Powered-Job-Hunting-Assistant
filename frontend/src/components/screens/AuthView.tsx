import React, { useState } from 'react';
import { ArrowLeft, LockKeyhole, Mail, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';
import { ClarioLogo } from '../common/ClarioLogo';

export const AuthView: React.FC<{ mode: 'login' | 'signup' }> = ({ mode }) => {
  const { login, register, setCurrentScreen, showToast } = useApp();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      if (mode === 'signup') await register(name.trim(), email.trim(), password); else await login(email.trim(), password);
      showToast(mode === 'signup' ? 'Account created. Welcome to Clario.' : 'Welcome back.');
    } catch (err: any) { showToast(err.message || 'Authentication failed', 'alert'); } finally { setLoading(false); }
  };
  return <div className="min-h-screen grid lg:grid-cols-2">
    <div className="hidden lg:flex bg-[#174C45] text-white p-12 flex-col justify-between"><ClarioLogo size="lg" variant="with-tagline" theme="dark" /><div><p className="text-sm text-white/70 mb-3">One connected job-search workspace</p><h1 className="text-5xl font-extrabold font-display leading-tight">Discover. Tailor.<br/>Prepare. Track.</h1><p className="mt-5 text-white/75 max-w-lg">Your resume, AI assistance, applications, interviews, and progress stay together.</p></div><p className="text-xs text-white/50">HackHorizon MVP • AI-powered career workflow</p></div>
    <div className="flex items-center justify-center p-6 sm:p-10"><div className="w-full max-w-md">
      <button onClick={() => setCurrentScreen('landing')} className="flex items-center gap-2 text-sm text-[#171A19]/60 mb-8"><ArrowLeft className="w-4 h-4" />Back</button>
      <div className="mb-7"><h2 className="text-3xl font-extrabold text-[#171A19] font-display">{mode === 'signup' ? 'Create your workspace' : 'Welcome back'}</h2><p className="text-sm text-[#171A19]/60 mt-2">{mode === 'signup' ? 'Start with a private account. Upload your resume after signing in.' : 'Sign in to your saved applications and AI tools.'}</p></div>
      <form onSubmit={submit} className="space-y-4">
        {mode === 'signup' && <label className="block"><span className="text-xs font-bold text-[#171A19]/70">FULL NAME</span><div className="relative mt-1.5"><User className="w-4 h-4 absolute left-3.5 top-3.5 text-[#171A19]/35"/><input required value={name} onChange={(e)=>setName(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#171A19]/15 bg-white focus:outline-none focus:ring-2 focus:ring-[#174C45]/20" placeholder="Alex Rivera"/></div></label>}
        <label className="block"><span className="text-xs font-bold text-[#171A19]/70">EMAIL</span><div className="relative mt-1.5"><Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#171A19]/35"/><input required type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#171A19]/15 bg-white focus:outline-none focus:ring-2 focus:ring-[#174C45]/20" placeholder="you@example.com"/></div></label>
        <label className="block"><span className="text-xs font-bold text-[#171A19]/70">PASSWORD</span><div className="relative mt-1.5"><LockKeyhole className="w-4 h-4 absolute left-3.5 top-3.5 text-[#171A19]/35"/><input required minLength={6} type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#171A19]/15 bg-white focus:outline-none focus:ring-2 focus:ring-[#174C45]/20" placeholder="At least 6 characters"/></div></label>
        <Button type="submit" size="lg" className="w-full" isLoading={loading}>{mode === 'signup' ? 'Create account' : 'Sign in'}</Button>
      </form>
      <p className="text-sm text-center text-[#171A19]/60 mt-6">{mode === 'signup' ? 'Already have an account?' : 'Need an account?'} <button className="font-bold text-[#174C45]" onClick={() => setCurrentScreen(mode === 'signup' ? 'login' : 'signup')}>{mode === 'signup' ? 'Log in' : 'Sign up'}</button></p>
    </div></div>
  </div>;
};
