import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();
  return <div className="fixed right-4 bottom-4 z-[100] space-y-2 w-[min(92vw,360px)]">{toasts.map((toast) => {
    const Icon = toast.type === 'alert' ? AlertTriangle : toast.type === 'info' ? Info : CheckCircle2;
    return <div key={toast.id} className="bg-white border border-[#171A19]/10 shadow-xl rounded-2xl p-4 flex gap-3 items-start"><Icon className={`w-5 h-5 shrink-0 ${toast.type==='alert'?'text-amber-600':'text-[#174C45]'}`}/><p className="text-sm text-[#171A19] flex-1">{toast.message}</p><button onClick={()=>removeToast(toast.id)} className="text-[#171A19]/35 hover:text-[#171A19]"><X className="w-4 h-4"/></button></div>;
  })}</div>;
};
