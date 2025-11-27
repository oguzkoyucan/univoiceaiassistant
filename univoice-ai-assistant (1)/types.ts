
export interface KnowledgeItem {
  id: string;
  category: string;
  question_tr: string;
  answer_tr: string;
  question_en: string;
  answer_en: string;
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: number;
}

export interface CallSession {
  id: string;
  customerName: string; // Simulated
  startTime: number;
  duration: number; // seconds
  messages: ChatMessage[];
  language: 'tr' | 'en';
  status: 'active' | 'completed' | 'forwarded';
  sentimentScore: number; // 0 to 100
  topics: string[];
  summary?: string;
  transferReason?: string; // 'sentiment', 'complexity', 'user_request'
}

export interface AgentResponse {
  response_text: string;
  sentiment_score: number; // 0-100
  requires_human_agent: boolean;
  identified_topics: string[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  SIMULATOR = 'SIMULATOR',
  KNOWLEDGE_BASE = 'KNOWLEDGE_BASE',
}

export interface AnalyticsData {
  totalCalls: number;
  avgDuration: number;
  resolutionRate: number;
  avgSentiment: number;
  topTopics: { name: string; count: number }[];
  transferStats: { reason: string; count: number }[];
}
