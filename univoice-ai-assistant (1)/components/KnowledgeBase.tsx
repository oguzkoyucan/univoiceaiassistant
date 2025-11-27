import React from 'react';
import { KnowledgeItem } from '../types';

interface KnowledgeBaseProps {
  items: KnowledgeItem[];
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ items }) => {
  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Knowledge Base</h2>
          <p className="text-slate-500 text-sm">Manage the RAG data source for the AI.</p>
        </div>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:bg-indigo-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Entry
        </button>
      </div>

      <div className="grid gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 transition-all hover:shadow-md">
             <div className="flex justify-between items-start mb-3">
               <span className="inline-block bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-xs font-semibold uppercase tracking-wide">
                 {item.category}
               </span>
               <div className="flex gap-2 text-slate-400">
                  <button className="hover:text-indigo-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                  <button className="hover:text-red-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
               </div>
             </div>

             <div className="grid md:grid-cols-2 gap-4">
               <div className="border-r border-slate-100 pr-4">
                 <h4 className="font-semibold text-slate-800 text-sm mb-1">Türkçe</h4>
                 <p className="text-sm font-medium text-indigo-900 mb-2">S: {item.question_tr}</p>
                 <p className="text-sm text-slate-600">C: {item.answer_tr}</p>
               </div>
               <div className="pl-4">
                 <h4 className="font-semibold text-slate-800 text-sm mb-1">English</h4>
                 <p className="text-sm font-medium text-indigo-900 mb-2">Q: {item.question_en}</p>
                 <p className="text-sm text-slate-600">A: {item.answer_en}</p>
               </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};