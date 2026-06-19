export type IndustryStatus = 'invited' | 'pending' | 'active' | 'inactive';

export interface Industry {
  id: string;
  name: string;
  sector: string;
  description: string | null;
  status: IndustryStatus;
  invited_at: string;
  joined_at: string | null;
  icon: string;
  color: string;
  tags: string[];
}

export interface Metric {
  id: string;
  industry_id: string;
  year: number;
  quarter: number;
  revenue: number | null;
  growth_rate: number | null;
  market_share: number | null;
  employment: number | null;
  investment: number | null;
  recorded_at: string;
}

export interface ComparisonSummary {
  id: string;
  name: string;
  sector: string;
  icon: string;
  color: string;
  avg_revenue: number | null;
  avg_growth: number | null;
  avg_market_share: number | null;
  peak_employment: number | null;
  total_investment: number | null;
}

export interface Note {
  id: string;
  industry_id: string;
  content: string;
  author: string;
  created_at: string;
}
