import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { IVRSimulator } from './components/IVRSimulator';
import { KnowledgeBase } from './components/KnowledgeBase';
import { AppView, KnowledgeItem, AnalyticsData, CallSession } from './types';
import { INITIAL_KNOWLEDGE_BASE, MOCK_ANALYTICS, INITIAL_LOGS } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeItem[]>(INITIAL_KNOWLEDGE_BASE);
  const [analytics, setAnalytics] = useState<AnalyticsData>(MOCK_ANALYTICS);
  const [callLogs, setCallLogs] = useState<CallSession[]>(INITIAL_LOGS);
  const [showKeyModal, setShowKeyModal] = useState(false);

  useEffect(() => {
    if (!process.env.API_KEY) {
        // In a real environment we might prompt, but for this output we assume env variable is set 
        // or we show a warning. Since I cannot prompt user in this output format easily,
        // I will just proceed. The Service checks for the key.
        // console.warn("API Key missing");
    }
  }, []);

  const handleCallComplete = (newSession: CallSession) => {
    setCallLogs(prev => [newSession, ...prev]);
    
    // Update Analytics Simulation
    setAnalytics(prev => ({
      ...prev,
      totalCalls: prev.totalCalls + 1,
      avgSentiment: Math.round((prev.avgSentiment * prev.totalCalls + newSession.sentimentScore) / (prev.totalCalls + 1)),
      // Simple mock topic update
      topTopics: prev.topTopics.map(t => 
        newSession.topics.includes(t.name) ? { ...t, count: t.count + 1 } : t
      )
    }));
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard analytics={analytics} logs={callLogs} />;
      case AppView.SIMULATOR:
        return <IVRSimulator knowledgeBase={knowledgeBase} onCallComplete={handleCallComplete} />;
      case AppView.KNOWLEDGE_BASE:
        return <KnowledgeBase items={knowledgeBase} />;
      default:
        return <Dashboard analytics={analytics} logs={callLogs} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      <main className="flex-1 h-full overflow-hidden relative">
        {/* Header for mobile/responsiveness could go here */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-50 pointer-events-none mix-blend-soft-light"></div>
        {renderView()}
      </main>
    </div>
  );
};

export default App;