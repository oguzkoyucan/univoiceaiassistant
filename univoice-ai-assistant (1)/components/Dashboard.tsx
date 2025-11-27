
import React from 'react';
import { AnalyticsData, CallSession } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

interface DashboardProps {
  analytics: AnalyticsData;
  logs: CallSession[];
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#10b981'];
const STATUS_COLORS = { 'sentiment': '#ef4444', 'complexity': '#f59e0b', 'user_request': '#3b82f6', 'knowledge_gap': '#8b5cf6' };

export const Dashboard: React.FC<DashboardProps> = ({ analytics, logs }) => {
  
  const recentCalls = logs.slice(0, 5);

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Calls" 
          value={analytics.totalCalls.toString()} 
          icon={<svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>}
          trend="+12% this week"
        />
        <StatCard 
          title="Avg Duration" 
          value={`${analytics.avgDuration}s`} 
          icon={<svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          trend="-5% vs target"
        />
        <StatCard 
          title="Resolution Rate" 
          value={`${analytics.resolutionRate}%`} 
          icon={<svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          trend="High automation"
        />
        <StatCard 
          title="Avg Sentiment" 
          value={analytics.avgSentiment.toString()} 
          icon={<svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          trend="Stable"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Topic Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-1">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Call Topics</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.topTopics}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="count"
                >
                  {analytics.topTopics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-2">
             {analytics.topTopics.map((t, i) => (
               <div key={i} className="flex items-center text-xs text-slate-500">
                 <span className="w-2 h-2 rounded-full mr-1" style={{background: COLORS[i % COLORS.length]}}></span>
                 {t.name}
               </div>
             ))}
          </div>
        </div>

        {/* Call Routing Logic */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
           <h3 className="text-lg font-semibold text-slate-800 mb-1">Call Routing Reasons</h3>
           <p className="text-xs text-slate-400 mb-4">Why calls were transferred to human agents</p>
           <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.transferStats} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="reason" type="category" width={100} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={30}>
                  {analytics.transferStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={(STATUS_COLORS as any)[entry.reason] || '#94a3b8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Simulated Backend Status */}
      <div className="bg-slate-900 text-slate-200 p-4 rounded-xl font-mono text-xs overflow-hidden">
         <div className="flex justify-between mb-2 border-b border-slate-700 pb-2">
            <span className="font-bold text-green-400">System Architecture: Simulated</span>
            <span>Backend: Client-Side (Gemini SDK)</span>
         </div>
         <div className="grid grid-cols-2 gap-4">
            <div>
               <span className="text-slate-500 block">IVR Engine</span>
               <span className="text-white">Gemini 2.5 Live API</span>
            </div>
            <div>
               <span className="text-slate-500 block">RAG Source</span>
               <span className="text-white">In-Memory JSON (12 Nodes)</span>
            </div>
            <div>
               <span className="text-slate-500 block">Vector DB</span>
               <span className="text-white">Simulated (Context Window)</span>
            </div>
            <div>
               <span className="text-slate-500 block">Webhook</span>
               <span className="text-white">React State Management</span>
            </div>
         </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800">Recent Call Sessions</h3>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Live Updates</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4 font-medium">ID</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Transfer Reason</th>
                <th className="p-4 font-medium">Sentiment</th>
                <th className="p-4 font-medium">Topic</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentCalls.map(call => (
                <tr key={call.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-slate-900 font-medium">#{call.id.slice(-4)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium
                      ${call.status === 'completed' ? 'bg-green-100 text-green-700' : 
                        call.status === 'forwarded' ? 'bg-orange-100 text-orange-700' : 
                        'bg-blue-100 text-blue-700'}`}>
                      {call.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500 italic">
                    {call.transferReason || '-'}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${call.sentimentScore > 70 ? 'bg-green-500' : call.sentimentScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                          style={{width: `${call.sentimentScore}%`}}
                        ></div>
                      </div>
                      <span className="text-xs text-slate-500">{call.sentimentScore}</span>
                    </div>
                  </td>
                   <td className="p-4 text-slate-600">
                    {call.topics[0]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between transition-all hover:shadow-md">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h4 className="text-2xl font-bold text-slate-800">{value}</h4>
      <p className="text-xs text-slate-400 mt-2">{trend}</p>
    </div>
    <div className="p-3 bg-slate-50 rounded-lg">
      {icon}
    </div>
  </div>
);
