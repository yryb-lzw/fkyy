import { get } from './http';
import type {
  StatisticsOverview,
  VisitTrendResponse,
  PurposeDistributionResponse,
  TopVisiteesResponse,
} from '@shared/statistics';

export const statisticsApi = {
  getOverview: () => get<StatisticsOverview>('/admin/statistics/overview'),

  getVisitTrend: (period?: 'day' | 'week' | 'month', startDate?: string, endDate?: string) =>
    get<VisitTrendResponse>('/admin/statistics/visit-trend', {
      params: { period, startDate, endDate },
    }),

  getPurposeDistribution: (startDate?: string, endDate?: string) =>
    get<PurposeDistributionResponse>('/admin/statistics/purpose-distribution', {
      params: { startDate, endDate },
    }),

  getTopVisitees: (startDate?: string, endDate?: string, limit?: number) =>
    get<TopVisiteesResponse>('/admin/statistics/top-visitees', {
      params: { startDate, endDate, limit },
    }),
};
