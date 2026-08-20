import { Controller, Get, Query } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import type {
  StatisticsOverview,
  VisitTrendResponse,
  PurposeDistributionResponse,
  TopVisiteesResponse,
} from '@shared/statistics';

@Controller('api/admin/statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('overview')
  async getOverview(): Promise<StatisticsOverview> {
    return this.statisticsService.getOverview();
  }

  @Get('visit-trend')
  async getVisitTrend(
    @Query('period') period?: 'day' | 'week' | 'month',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<VisitTrendResponse> {
    return this.statisticsService.getVisitTrend(period, startDate, endDate);
  }

  @Get('purpose-distribution')
  async getPurposeDistribution(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<PurposeDistributionResponse> {
    return this.statisticsService.getPurposeDistribution(startDate, endDate);
  }

  @Get('top-visitees')
  async getTopVisitees(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: string,
  ): Promise<TopVisiteesResponse> {
    return this.statisticsService.getTopVisitees(
      startDate,
      endDate,
      limit ? parseInt(limit, 10) : undefined,
    );
  }
}
