import React from 'react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  
  const NavItem = ({ view, label, icon }: { view: AppView; label: string; icon: React.ReactNode }) => (
    <button
      onClick={() => onChangeView(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm
        ${currentView === view 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
          : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-700'}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col p-4">
      <div className="flex items-center gap-3 px-2 mb-10 mt-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
          U
        </div>
        <div className="flex flex-col">
          <span className="text-slate-900 font-bold tracking-tight">UniVoice AI</span>
          <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">Admin Console</span>
        </div>
      </div>

      <nav className="space-y-2 flex-1">
        <NavItem 
          view={AppView.DASHBOARD} 
          label="Dashboard" 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
        />
        <NavItem 
          view={AppView.SIMULATOR} 
          label="IVR Simulator" 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>}
        />
        <NavItem 
          view={AppView.KNOWLEDGE_BASE} 
          label="Knowledge Base" 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
        />
      </nav>

      <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
        <h5 className="text-indigo-900 font-semibold text-sm mb-1">System Status</h5>
        <div className="flex items-center gap-2 text-xs text-indigo-600 mb-1">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          Gemini 2.5 Flash: Active
        </div>
        <div className="flex items-center gap-2 text-xs text-indigo-600">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          Knowledge Base: Synced
        </div>
      </div>
    </div>
  );
};