export interface StatisticsOverview {
  todayVisits: number;
  monthVisits: number;
  approvalRate: number;
  averageVisitDurationMinutes: number;
}

export interface TrendItem {
  date: string;
  count: number;
}

export interface VisitTrendResponse {
  items: TrendItem[];
}

export interface PurposeDistributionItem {
  purpose: string;
  count: number;
}

export interface PurposeDistributionResponse {
  items: PurposeDistributionItem[];
}

export interface TopVisiteeItem {
  visiteeName: string;
  department: string;
  count: number;
}

export interface TopVisiteesResponse {
  items: TopVisiteeItem[];
}
