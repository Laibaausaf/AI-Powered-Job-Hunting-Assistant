import React, { useState } from 'react';
import { Brain, Send, Sparkles, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { AnswerFeedback, InterviewSession } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export const InterviewPrepView: React.FC = () => {
  const { selectedJob, showToast } = useApp();
  const [jd, setJd] = useState(selectedJob?.description || '');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<InterviewSession|null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<Record<number,AnswerFeedback>>({});
  const [sending, setSending] = useState(false);

  const generate = async () => {
    if (!selectedJob && !jd.trim()) return showToast('Select a job or paste a job description.', 'alert');
    setLoading(true);
    try { const data = await api.generateInterview(selectedJob ? {job_id:Number(selectedJob.id), num_questions:8}:{job_description:jd,num_questions:8}) as InterviewSession; setSession(data); setIndex(0); setFeedback({}); setAnswer(''); showToast(`${data.questions.length} tailored questions generated.`); }
    catch(e:any){showToast(e.message,'alert')} finally{setLoading(false)}
  };
  const submit = async () => {
    if (!session || !answer.trim()) return;
    setSending(true);
    try { const fb = await api.submitInterviewAnswer({session_id:session.id,question_index:index,answer_text:answer}) as AnswerFeedback; setFeedback(p=>({...p,[index]:fb})); setAnswer(''); showToast('AI feedback saved.'); }
    catch(e:any){showToast(e.message,'alert')} finally{setSending(false)}
  };
  const answered = Object.keys(feedback).length;
  const q = session?.questions[index];
  return <div className="space-y-6 pb-12"><div><h1 className="text-2xl sm:text-3xl font-extrabold font-display">Interview Prep</h1><p className="text-sm text-[#171A19]/60 mt-1">Generate role-specific questions, then complete at least three answers in sequence.</p></div>
    <Card className="p-6 bg-white"><div className="flex items-center gap-2 mb-4"><Brain className="w-5 h-5 text-[#174C45]"/><h2 className="font-bold">Interview target</h2></div>{selectedJob?<div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#171A19]/10"><div className="font-bold">{selectedJob.title} — {selectedJob.company}</div><p className="text-xs text-[#171A19]/55 mt-2 line-clamp-3">{selectedJob.description}</p></div>:<textarea value={jd} onChange={e=>setJd(e.target.value)} rows={6} className="w-full p-3 rounded-xl border border-[#171A19]/10" placeholder="Paste a job description…"/>}<Button className="mt-4" onClick={generate} isLoading={loading} icon={<Sparkles className="w-4 h-4"/>}>Generate 8+ questions</Button></Card>
    {session && <><div className="grid grid-cols-3 gap-3">{(['behavioral','technical','culture_fit'] as const).map(cat=><Card key={cat} className="p-4 text-center"><div className="text-2xl font-extrabold text-[#174C45]">{session.questions.filter(q=>q.category===cat).length}</div><div className="text-xs text-[#171A19]/55 mt-1 capitalize">{cat.replace('_',' ')}</div></Card>)}</div>
      <Card className="p-6 bg-white"><div className="flex flex-wrap justify-between gap-3 mb-5"><div><span className="text-xs font-bold uppercase text-[#174C45]">Question {index+1} of {session.questions.length} • {q?.category.replace('_',' ')}</span><h2 className="text-xl font-bold mt-2 font-display">{q?.question}</h2></div><div className={`text-xs font-bold px-3 py-1.5 rounded-full ${answered>=3?'bg-[#B9DED1]/40 text-[#174C45]':'bg-[#F6F4EE]'}`}>{answered}/3 required answers completed</div></div><div className="grid lg:grid-cols-[1fr_.8fr] gap-5"><div><textarea value={answer} onChange={e=>setAnswer(e.target.value)} rows={8} className="w-full p-4 rounded-2xl border border-[#171A19]/10 bg-[#FAF9F5]" placeholder="Type your interview answer…"/><Button className="mt-3" onClick={submit} isLoading={sending} disabled={!answer.trim()} icon={<Send className="w-4 h-4"/>}>Submit for AI feedback</Button></div><div className="rounded-2xl bg-[#FAF9F5] border border-[#171A19]/10 p-4"><h3 className="font-bold text-sm">What a strong answer covers</h3><ul className="mt-3 space-y-2">{q?.answer_outline.map((x,i)=><li key={i} className="text-xs text-[#171A19]/65 flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#174C45] shrink-0 mt-0.5"/>{x}</li>)}</ul></div></div>
      {feedback[index] && <div className="mt-5 rounded-2xl border border-[#B9DED1]/70 bg-[#B9DED1]/20 p-5"><div className="grid grid-cols-3 gap-3 mb-4">{(['clarity','structure','relevance'] as const).map(k=><div key={k} className="bg-white rounded-xl p-3 text-center"><div className="text-xl font-extrabold text-[#174C45]">{feedback[index][k]}/5</div><div className="text-[10px] uppercase text-[#171A19]/50">{k}</div></div>)}</div><p className="text-sm leading-relaxed">{feedback[index].notes}</p></div>}
      <div className="flex justify-between mt-5"><Button variant="secondary" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous</Button><Button disabled={index>=session.questions.length-1 || !feedback[index]} onClick={()=>setIndex(i=>i+1)}>Next question</Button></div></Card></>}
  </div>;
};
