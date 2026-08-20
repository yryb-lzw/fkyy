import { Injectable, Logger } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE } from '@server/database/database.module';
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { sql, eq, desc, gte, lt, and } from 'drizzle-orm';

import { appointment, visitee } from '@server/database/tables';
import type {
  StatisticsOverview,
  TrendItem,
  PurposeDistributionItem,
  TopVisiteeItem,
} from '@shared/statistics';

@Injectable()
export class StatisticsService {
  private readonly logger = new Logger(StatisticsService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async getOverview(): Promise<StatisticsOverview> {
    const now = new Date();

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const [todayResult] = await this.db
      .select({ count: sql`COUNT(*)::int` })
      .from(appointment)
      .where(and(
        sql`${appointment.status} <> 'cancelled'`,
        gte(appointment.expectedVisitTime, todayStart),
        lt(appointment.expectedVisitTime, todayEnd),
      ));

    const [monthResult] = await this.db
      .select({ count: sql`COUNT(*)::int` })
      .from(appointment)
      .where(and(
        sql`${appointment.status} <> 'cancelled'`,
        gte(appointment.expectedVisitTime, monthStart),
        lt(appointment.expectedVisitTime, monthEnd),
      ));

    const [approvalResult] = await this.db
      .select({
        total: sql`COUNT(*)::int`,
        approved: sql`COUNT(CASE WHEN ${appointment.status} = ANY(ARRAY['approved','checked_in','checked_out']::varchar[]) THEN 1 END)::int`,
      })
      .from(appointment);

    const total = Number(approvalResult.total);
    const approved = Number(approvalResult.approved);
    const approvalRate = total > 0 ? Math.round((approved / total) * 1000) / 10 : 0;

    const [durationResult] = await this.db
      .select({
        avgMinutes: sql`COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (${appointment.actualLeaveTime} - ${appointment.actualArrivalTime})) / 60)), 0)`.mapWith(Number),
      })
      .from(appointment)
      .where(sql`
        ${appointment.status} = 'checked_out'
        AND ${appointment.actualArrivalTime} IS NOT NULL
        AND ${appointment.actualLeaveTime} IS NOT NULL
      `);

    return {
      todayVisits: Number(todayResult.count),
      monthVisits: Number(monthResult.count),
      approvalRate,
      averageVisitDurationMinutes: Number(durationResult.avgMinutes),
    };
  }

  async getVisitTrend(
    period: 'day' | 'week' | 'month' = 'day',
    startDate?: string,
    endDate?: string,
  ): Promise<{ items: TrendItem[] }> {
    let start: Date;
    let end: Date;

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
      end.setDate(end.getDate() + 1);
    } else {
      end = new Date();
      end.setDate(end.getDate() + 1);
      if (period === 'day') {
        start = new Date();
        start.setDate(start.getDate() - 6);
      } else if (period === 'week') {
        start = new Date();
        start.setDate(start.getDate() - 28);
      } else {
        start = new Date();
        start.setMonth(start.getMonth() - 5);
        start.setDate(1);
      }
    }

    const result = await this.db
      .select({
        dateStr: sql`DATE(${appointment.expectedVisitTime})::text`,
        count: sql`COUNT(*)::int`,
      })
      .from(appointment)
      .where(and(
        sql`${appointment.status} <> 'cancelled'`,
        gte(appointment.expectedVisitTime, start),
        lt(appointment.expectedVisitTime, end),
      ))
      .groupBy(sql`DATE(${appointment.expectedVisitTime})`)
      .orderBy(sql`DATE(${appointment.expectedVisitTime})`);

    const items: TrendItem[] = result.map((row) => ({
      date: String(row.dateStr),
      count: Number(row.count),
    }));

    return { items };
  }

  async getPurposeDistribution(startDate?: string, endDate?: string): Promise<{
    items: PurposeDistributionItem[];
  }> {
    const whereConditions = [sql`${appointment.status} <> 'cancelled'`];
    if (startDate) {
      whereConditions.push(gte(appointment.expectedVisitTime, new Date(startDate)));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setDate(end.getDate() + 1);
      whereConditions.push(lt(appointment.expectedVisitTime, end));
    }

    const result = await this.db
      .select({
        purpose: sql`LEFT(${appointment.purpose}, 20)`,
        count: sql`COUNT(*)::int`,
      })
      .from(appointment)
      .where(whereConditions.length > 1 ? and(...whereConditions) : whereConditions[0])
      .groupBy(sql`LEFT(${appointment.purpose}, 20)`)
      .orderBy(desc(sql`COUNT(*)::int`))
      .limit(10);

    const items: PurposeDistributionItem[] = result.map((row) => ({
      purpose: String(row.purpose),
      count: Number(row.count),
    }));

    return { items };
  }

  async getTopVisitees(startDate?: string, endDate?: string, limit = 10): Promise<{
    items: TopVisiteeItem[];
  }> {
    const whereConditions = [sql`${appointment.status} <> 'cancelled'`];
    if (startDate) {
      whereConditions.push(gte(appointment.expectedVisitTime, new Date(startDate)));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setDate(end.getDate() + 1);
      whereConditions.push(lt(appointment.expectedVisitTime, end));
    }

    const result = await this.db
      .select({
        visiteeName: visitee.name,
        department: visitee.department,
        count: sql`COUNT(${appointment.id})::int`,
      })
      .from(appointment)
      .leftJoin(visitee, eq(appointment.visiteeId, visitee.id))
      .where(whereConditions.length > 1 ? and(...whereConditions) : whereConditions[0])
      .groupBy(visitee.name, visitee.department)
      .orderBy(desc(sql`COUNT(${appointment.id})::int`))
      .limit(limit);

    const items: TopVisiteeItem[] = result.map((row) => ({
      visiteeName: row.visiteeName ?? '未知',
      department: row.department ?? '',
      count: Number(row.count),
    }));

    return { items };
  }
}
