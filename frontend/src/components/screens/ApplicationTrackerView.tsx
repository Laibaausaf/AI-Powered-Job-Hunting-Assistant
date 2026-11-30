import React, { useEffect, useState } from 'react';
import { CalendarDays, MapPin, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ApplicationStatus } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { StatusBadge } from '../ui/StatusBadge';

const statuses: ApplicationStatus[] = ['Saved','Applied','Interviewing','Offer','Rejected','Closed'];

export const ApplicationTrackerView: React.FC = () => {
  const { applications, refreshApplications, updateApplicationStatus, showToast } = useApp();
  const [dates, setDates] = useState<Record<string,string>>({});
  useEffect(()=>{refreshApplications().catch((e)=>showToast(e.message,'alert'));},[]);
  const saveDate = async (id:string,status:ApplicationStatus) => {
    try { await updateApplicationStatus(id,status,dates[id] ? new Date(`${dates[id]}T12:00:00`).toISOString() : null); }
    catch(e:any){showToast(e.message,'alert')}
  };
  return <div className="space-y-6 pb-12"><div className="flex flex-wrap justify-between gap-3"><div><h1 className="text-2xl sm:text-3xl font-extrabold font-display">Application Tracker</h1><p className="text-sm text-[#171A19]/60 mt-1">Persistent statuses and follow-up dates from your SQLite-backed account.</p></div><Button size="sm" variant="secondary" onClick={()=>refreshApplications()} icon={<RefreshCw className="w-3.5 h-3.5"/>}>Refresh</Button></div>
    <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">{statuses.map(s=><Card key={s} className="p-3 text-center"><div className="text-xl font-extrabold text-[#174C45]">{applications.filter(a=>a.status===s).length}</div><div className="text-[10px] uppercase text-[#171A19]/50 mt-1">{s}</div></Card>)}</div>
    <Card className="p-5 bg-white"><div className="flex items-center justify-between mb-4"><h2 className="font-bold">Pipeline by status</h2><span className="text-xs text-[#171A19]/45">Live from SQLite</span></div><div className="space-y-3">{statuses.map(s=>{const count=applications.filter(a=>a.status===s).length; const max=Math.max(1,...statuses.map(x=>applications.filter(a=>a.status===x).length)); return <div key={s} className="grid grid-cols-[90px_1fr_30px] gap-3 items-center"><span className="text-xs font-semibold text-[#171A19]/60">{s}</span><div className="h-2.5 rounded-full bg-[#F1EFEA] overflow-hidden"><div className="h-full rounded-full bg-[#174C45]" style={{width:`${count/max*100}%`}}/></div><span className="text-xs font-bold text-right">{count}</span></div>})}</div></Card>
    {applications.length===0?<Card className="p-12 text-center"><h3 className="font-bold">No tracked jobs yet.</h3><p className="text-sm text-[#171A19]/60 mt-2">Save a job from Find Jobs to start your pipeline.</p></Card>:<div className="space-y-4">{applications.map(app=><Card key={app.id} className="p-5 bg-white"><div className="flex flex-col xl:flex-row gap-5 xl:items-center"><div className="flex-1"><div className="flex flex-wrap gap-2 items-center"><h3 className="font-bold text-lg">{app.title}</h3><StatusBadge status={app.status}/></div><div className="text-sm text-[#171A19]/60 mt-1 flex flex-wrap gap-3"><span>{app.company}</span><span className="flex gap-1 items-center"><MapPin className="w-3.5 h-3.5"/>{app.location}</span><span>{app.salary}</span></div><div className="text-xs text-[#171A19]/45 mt-2">Last updated {new Date(app.lastUpdated).toLocaleString()}</div></div><div className="grid sm:grid-cols-[170px_170px_auto] gap-2 items-end"><label className="text-xs font-semibold text-[#171A19]/60">Status<select value={app.status} onChange={e=>updateApplicationStatus(app.id,e.target.value as ApplicationStatus,app.followUpDate||null).catch(err=>showToast(err.message,'alert'))} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-[#171A19]/10 bg-[#FAF9F5]">{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label className="text-xs font-semibold text-[#171A19]/60">Follow-up date<div className="relative mt-1"><CalendarDays className="w-3.5 h-3.5 absolute left-3 top-3 text-[#171A19]/35"/><input type="date" value={dates[app.id] ?? (app.followUpDate ? app.followUpDate.slice(0,10):'')} onChange={e=>setDates(p=>({...p,[app.id]:e.target.value}))} className="w-full pl-9 pr-2 py-2.5 rounded-xl border border-[#171A19]/10 bg-[#FAF9F5]"/></div></label><Button size="sm" onClick={()=>saveDate(app.id,app.status)}>Save date</Button></div></div></Card>)}</div>}
  </div>;
};
