import React, { useState } from 'react';
import { FileCheck, Mail, Upload, UserRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { SkillBadge } from '../ui/SkillBadge';

export const ProfileView: React.FC = () => {
  const { profile, refreshProfile, showToast } = useApp();
  const [file,setFile]=useState<File|null>(null); const [loading,setLoading]=useState(false);
  const upload=async()=>{if(!file)return;setLoading(true);try{await api.uploadResume(file);await refreshProfile();showToast('Resume updated successfully.')}catch(e:any){showToast(e.message,'alert')}finally{setLoading(false)}};
  return <div className="space-y-6 pb-12"><div><h1 className="text-2xl sm:text-3xl font-extrabold font-display">Profile & Resume</h1><p className="text-sm text-[#171A19]/60 mt-1">Only backend-supported profile data is shown here.</p></div>
    <div className="grid lg:grid-cols-[.7fr_1.3fr] gap-6"><Card className="p-6 bg-white"><div className="w-14 h-14 rounded-2xl bg-[#174C45] text-white grid place-items-center"><UserRound className="w-6 h-6"/></div><h2 className="text-xl font-bold mt-4">{profile?.full_name || 'Candidate'}</h2><div className="flex gap-2 items-center text-sm text-[#171A19]/60 mt-2"><Mail className="w-4 h-4"/>{profile?.email}</div><div className={`mt-5 p-3 rounded-xl border text-xs font-semibold flex gap-2 items-center ${profile?.has_resume?'bg-[#B9DED1]/25 border-[#B9DED1]/60 text-[#174C45]':'bg-[#FAF9F5] border-[#171A19]/10'}`}><FileCheck className="w-4 h-4"/>{profile?.has_resume?'Resume parsed and ready':'No resume uploaded yet'}</div></Card>
      <Card className="p-6 bg-white"><div className="flex items-center gap-2"><Upload className="w-5 h-5 text-[#174C45]"/><h2 className="font-bold">Resume parser</h2></div><p className="text-xs text-[#171A19]/55 mt-2">Upload PDF, DOCX, or TXT. Your resume text and extracted skills are stored per user.</p><div className="mt-5 flex flex-col sm:flex-row gap-3"><input type="file" accept=".pdf,.docx,.txt" onChange={e=>setFile(e.target.files?.[0]||null)} className="flex-1 text-sm file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-[#F6F4EE] file:font-semibold"/><Button onClick={upload} isLoading={loading} disabled={!file}>Upload resume</Button></div><div className="mt-6"><div className="text-xs font-bold uppercase text-[#171A19]/50 mb-3">Extracted skills</div>{profile?.extracted_skills?.length?<div className="flex flex-wrap gap-2">{profile.extracted_skills.map(s=><SkillBadge key={s} skill={s} type="matched"/>)}</div>:<p className="text-sm text-[#171A19]/50">Skills will appear after resume parsing.</p>}</div></Card></div>
  </div>;
};
