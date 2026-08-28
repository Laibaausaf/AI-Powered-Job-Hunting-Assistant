import React from 'react';
import { Bookmark, Search } from 'lucide-react';
import { useApp, mapJobResult } from '../../context/AppContext';
import { api } from '../../services/api';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';

export const SavedJobsView: React.FC = () => {
  const { applications, setCurrentScreen, setSelectedJob, showToast } = useApp();
  const saved = applications.filter(a=>a.status==='Saved');
  const open = async(jobId:string)=>{try{const row=await api.getJob(jobId);setSelectedJob(mapJobResult(row));setCurrentScreen('job-details')}catch(e:any){showToast(e.message,'alert')}};
  return <div className="space-y-6 pb-12"><div><h1 className="text-2xl sm:text-3xl font-extrabold font-display">Saved Jobs</h1><p className="text-sm text-[#171A19]/60 mt-1">Saved roles come from your persistent backend tracker.</p></div>{saved.length===0?<Card className="p-12 text-center"><Bookmark className="w-8 h-8 mx-auto text-[#174C45]"/><h3 className="font-bold mt-3">No saved jobs yet</h3><Button className="mt-4" onClick={()=>setCurrentScreen('find-jobs')} icon={<Search className="w-4 h-4"/>}>Find jobs</Button></Card>:<div className="space-y-4">{saved.map(a=><Card key={a.id} className="p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><div className="flex gap-2 items-center"><h3 className="font-bold text-lg">{a.title}</h3><StatusBadge status={a.status}/></div><p className="text-sm text-[#171A19]/60 mt-1">{a.company} • {a.location} • {a.salary}</p></div><Button size="sm" onClick={()=>open(a.jobId)}>View job</Button></Card>)}</div>}</div>;
};
