import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE } from '@server/database/database.module';
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { eq, like, desc, count, and, or } from 'drizzle-orm';

import { visitee } from '@server/database/tables';
import type { Visitee, VisiteeCreateRequest, VisiteeUpdateRequest, VisiteeOption } from '@shared/visitee';

@Injectable()
export class VisiteeService {
  private readonly logger = new Logger(VisiteeService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async getList(page: number, pageSize: number, keyword?: string): Promise<{ items: Visitee[]; total: number }> {
    const whereConditions = [];
    if (keyword) {
      const kw = `%${keyword}%`;
      whereConditions.push(or(
        like(visitee.name, kw),
        like(visitee.department, kw),
      ));
    }

    const baseQuery = whereConditions.length > 0
      ? this.db.select().from(visitee).where(and(...whereConditions))
      : this.db.select().from(visitee);

    const [countResult] = await this.db
      .select({ count: count() })
      .from(visitee)
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

    const total = Number(countResult.count);

    const offset = (page - 1) * pageSize;
    const rows = await baseQuery
      .orderBy(desc(visitee.createdAt))
      .limit(pageSize)
      .offset(offset);

    const items: Visitee[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      department: row.department,
      phone: row.phone,
      status: row.status as 'active' | 'inactive',
    }));

    return { items, total };
  }

  async getOptions(): Promise<VisiteeOption[]> {
    const rows = await this.db
      .select({
        id: visitee.id,
        name: visitee.name,
        department: visitee.department,
      })
      .from(visitee)
      .where(eq(visitee.status, 'active'))
      .orderBy(visitee.name);

    return rows;
  }

  async getById(id: string): Promise<Visitee> {
    const [row] = await this.db.select().from(visitee).where(eq(visitee.id, id)).limit(1);
    if (!row) {
      throw new NotFoundException('被访人不存在');
    }
    return {
      id: row.id,
      name: row.name,
      department: row.department,
      phone: row.phone,
      status: row.status as 'active' | 'inactive',
    };
  }

  async create(data: VisiteeCreateRequest): Promise<Visitee> {
    if (!data.name || !data.department || !data.phone) {
      throw new BadRequestException('姓名、部门和联系电话不能为空');
    }
    const [row] = await this.db.insert(visitee).values({
      name: data.name,
      department: data.department,
      phone: data.phone,
      status: 'active',
    }).returning();

    return {
      id: row.id,
      name: row.name,
      department: row.department,
      phone: row.phone,
      status: row.status as 'active' | 'inactive',
    };
  }

  async update(id: string, data: VisiteeUpdateRequest): Promise<boolean> {
    const patch: Partial<typeof visitee.$inferInsert> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.department !== undefined) patch.department = data.department;
    if (data.phone !== undefined) patch.phone = data.phone;
    if (data.status !== undefined) patch.status = data.status;

    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('未提供可更新字段');
    }

    const updated = await this.db.update(visitee)
      .set(patch)
      .where(eq(visitee.id, id))
      .returning({ id: visitee.id });

    if (updated.length === 0) {
      throw new NotFoundException('被访人不存在');
    }
    return true;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.db.delete(visitee)
      .where(eq(visitee.id, id))
      .returning({ id: visitee.id });

    if (deleted.length === 0) {
      throw new NotFoundException('被访人不存在');
    }
    return true;
  }
}
