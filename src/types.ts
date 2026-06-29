export interface NewsItem {
  id: string;
  categoryCode: 'hc' | 'bio' | 'agentic' | 'energy' | 'orbital' | 'philosophy' | 'tools';
  categoryName: string;
  title: string;
  teaser: string;
  audacity: string;
  futureImpact: string;
  source: string;
  time: string;
  date: string;
}

export interface BotStatus {
  initialized: boolean;
  username: string;
  subscribersCount: number;
  hasToken: boolean;
}

export interface DashboardData {
  news: NewsItem[];
  botStatus: BotStatus;
  nextScheduledTime: string; // Time in Moscow timezone when next update runs
}
