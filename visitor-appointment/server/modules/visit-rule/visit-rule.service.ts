import { Injectable, Logger, BadRequestException, Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE } from '@server/database/database.module';
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { visitRule } from '@server/database/tables';
import type { VisitRule, VisitRuleUpdateRequest } from '@shared/visit-rule';

@Injectable()
export class VisitRuleService {
  private readonly logger = new Logger(VisitRuleService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async get(): Promise<VisitRule> {
    const rows = await this.db.select().from(visitRule).limit(1);
    if (rows.length === 0) {
      const [created] = await this.db.insert(visitRule).values({
        dailyMaxVisitors: 50,
        visitStartTime: '09:00',
        visitEndTime: '18:00',
        maxCompanions: 5,
        maxAdvanceDays: 7,
      }).returning();
      return this.mapToDto(created);
    }
    return this.mapToDto(rows[0]);
  }

  async update(data: VisitRuleUpdateRequest): Promise<boolean> {
    if (data.dailyMaxVisitors < 1) {
      throw new BadRequestException('每日最大访客数必须大于0');
    }
    if (data.maxCompanions < 0) {
      throw new BadRequestException('最大随行人数不能小于0');
    }
    if (data.maxAdvanceDays < 1) {
      throw new BadRequestException('提前预约天数必须大于0');
    }

    const existing = await this.db.select().from(visitRule).limit(1);
    if (existing.length === 0) {
      await this.db.insert(visitRule).values({
        dailyMaxVisitors: data.dailyMaxVisitors,
        visitStartTime: data.visitStartTime,
        visitEndTime: data.visitEndTime,
        maxCompanions: data.maxCompanions,
        maxAdvanceDays: data.maxAdvanceDays,
      });
      return true;
    }

    await this.db.update(visitRule).set({
      dailyMaxVisitors: data.dailyMaxVisitors,
      visitStartTime: data.visitStartTime,
      visitEndTime: data.visitEndTime,
      maxCompanions: data.maxCompanions,
      maxAdvanceDays: data.maxAdvanceDays,
    });
    return true;
  }

  private mapToDto(row: typeof visitRule.$inferSelect): VisitRule {
    return {
      dailyMaxVisitors: row.dailyMaxVisitors,
      visitStartTime: row.visitStartTime,
      visitEndTime: row.visitEndTime,
      maxCompanions: row.maxCompanions,
      maxAdvanceDays: row.maxAdvanceDays,
    };
  }
}
