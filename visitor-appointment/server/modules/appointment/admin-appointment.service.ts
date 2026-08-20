import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE } from '@server/database/database.module';
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { eq, like, desc, count, and, or, gte, lt, sql } from 'drizzle-orm';

import { appointment, visitee } from '@server/database/tables';
import type { Appointment, AppointmentStatus } from '@shared/appointment';

@Injectable()
export class AdminAppointmentService {
  private readonly logger = new Logger(AdminAppointmentService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async getList(params: {
    page: number;
    pageSize: number;
    status?: string;
    visitorName?: string;
    visiteeName?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{ items: Appointment[]; total: number }> {
    const whereConditions = this.buildWhereConditions(params);

    const baseQuery = this.db
      .select({
        id: appointment.id,
        appointmentNo: appointment.appointmentNo,
        visitorName: appointment.visitorName,
        phone: appointment.phone,
        visiteeName: visitee.name,
        visiteeDepartment: visitee.department,
        purpose: appointment.purpose,
        expectedVisitTime: appointment.expectedVisitTime,
        companionCount: appointment.companionCount,
        status: appointment.status,
        createdAt: appointment.createdAt,
        actualArrivalTime: appointment.actualArrivalTime,
        actualLeaveTime: appointment.actualLeaveTime,
        rejectReason: appointment.rejectReason,
        visiteeId: appointment.visiteeId,
        idCard: appointment.idCard,
      })
      .from(appointment)
      .leftJoin(visitee, eq(appointment.visiteeId, visitee.id))
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

    const [countResult] = await this.db
      .select({ count: count() })
      .from(appointment)
      .leftJoin(visitee, eq(appointment.visiteeId, visitee.id))
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

    const total = Number(countResult.count);

    const offset = (params.page - 1) * params.pageSize;
    const rows = await baseQuery
      .orderBy(desc(appointment.createdAt))
      .limit(params.pageSize)
      .offset(offset);

    const items: Appointment[] = rows.map((row) => ({
      id: row.id,
      appointmentNo: row.appointmentNo,
      visitorName: row.visitorName,
      phone: row.phone,
      visiteeId: row.visiteeId,
      visiteeName: row.visiteeName ?? '',
      visiteeDepartment: row.visiteeDepartment ?? '',
      purpose: row.purpose,
      expectedVisitTime: row.expectedVisitTime.toISOString(),
      companionCount: row.companionCount,
      status: row.status as AppointmentStatus,
      createdAt: row.createdAt.toISOString(),
      actualArrivalTime: row.actualArrivalTime
        ? row.actualArrivalTime.toISOString()
        : undefined,
      actualLeaveTime: row.actualLeaveTime
        ? row.actualLeaveTime.toISOString()
        : undefined,
      rejectReason: row.rejectReason ?? undefined,
      idCard: row.idCard,
    }));

    return { items, total };
  }

  async getDetail(id: string): Promise<Appointment> {
    const [row] = await this.db
      .select({
        id: appointment.id,
        appointmentNo: appointment.appointmentNo,
        visitorName: appointment.visitorName,
        phone: appointment.phone,
        idCard: appointment.idCard,
        visiteeName: visitee.name,
        visiteeDepartment: visitee.department,
        visiteeId: appointment.visiteeId,
        purpose: appointment.purpose,
        expectedVisitTime: appointment.expectedVisitTime,
        companionCount: appointment.companionCount,
        status: appointment.status,
        createdAt: appointment.createdAt,
        actualArrivalTime: appointment.actualArrivalTime,
        actualLeaveTime: appointment.actualLeaveTime,
        rejectReason: appointment.rejectReason,
      })
      .from(appointment)
      .leftJoin(visitee, eq(appointment.visiteeId, visitee.id))
      .where(eq(appointment.id, id))
      .limit(1);

    if (!row) {
      throw new NotFoundException('预约不存在');
    }

    return {
      id: row.id,
      appointmentNo: row.appointmentNo,
      visitorName: row.visitorName,
      phone: row.phone,
      idCard: row.idCard,
      visiteeId: row.visiteeId,
      visiteeName: row.visiteeName ?? '',
      visiteeDepartment: row.visiteeDepartment ?? '',
      purpose: row.purpose,
      expectedVisitTime: row.expectedVisitTime.toISOString(),
      companionCount: row.companionCount,
      status: row.status as AppointmentStatus,
      createdAt: row.createdAt.toISOString(),
      actualArrivalTime: row.actualArrivalTime
        ? row.actualArrivalTime.toISOString()
        : undefined,
      actualLeaveTime: row.actualLeaveTime
        ? row.actualLeaveTime.toISOString()
        : undefined,
      rejectReason: row.rejectReason ?? undefined,
    };
  }

  async approve(id: string, approved: boolean, rejectReason?: string, approverId?: string) {
    const [existing] = await this.db
      .select({ id: appointment.id, status: appointment.status })
      .from(appointment)
      .where(eq(appointment.id, id))
      .limit(1);

    if (!existing) {
      throw new NotFoundException('预约不存在');
    }
    if (existing.status !== 'pending') {
      throw new ConflictException('只有待审核状态的预约可以审批');
    }
    if (!approved && !rejectReason) {
      throw new BadRequestException('驳回必须填写原因');
    }

    const now = new Date();
    const newStatus = approved ? 'approved' : 'rejected';

    const patch: any = {
      status: newStatus,
      approveTime: now,
    };
    if (!approved) {
      patch.rejectReason = rejectReason;
    }
    if (approverId) {
      patch.approver = approverId;
    }

    const updated = await this.db
      .update(appointment)
      .set(patch)
      .where(eq(appointment.id, id))
      .returning({ id: appointment.id, status: appointment.status });

    if (updated.length === 0) {
      throw new NotFoundException('预约不存在');
    }

    return { success: true, status: updated[0].status as AppointmentStatus };
  }

  async checkIn(id: string) {
    const [existing] = await this.db
      .select({ id: appointment.id, status: appointment.status })
      .from(appointment)
      .where(eq(appointment.id, id))
      .limit(1);

    if (!existing) {
      throw new NotFoundException('预约不存在');
    }
    if (existing.status !== 'approved') {
      throw new ConflictException('只有已通过的预约可以签到');
    }

    const now = new Date();
    const updated = await this.db
      .update(appointment)
      .set({ status: 'checked_in', actualArrivalTime: now })
      .where(eq(appointment.id, id))
      .returning({ id: appointment.id, actualArrivalTime: appointment.actualArrivalTime });

    if (updated.length === 0) {
      throw new NotFoundException('预约不存在');
    }

    return {
      success: true,
      actualArrivalTime: updated[0].actualArrivalTime.toISOString(),
    };
  }

  async checkOut(id: string) {
    const [existing] = await this.db
      .select({ id: appointment.id, status: appointment.status })
      .from(appointment)
      .where(eq(appointment.id, id))
      .limit(1);

    if (!existing) {
      throw new NotFoundException('预约不存在');
    }
    if (existing.status !== 'checked_in') {
      throw new ConflictException('只有已到访的预约可以离厂登记');
    }

    const now = new Date();
    const updated = await this.db
      .update(appointment)
      .set({ status: 'checked_out', actualLeaveTime: now })
      .where(eq(appointment.id, id))
      .returning({ id: appointment.id, actualLeaveTime: appointment.actualLeaveTime });

    if (updated.length === 0) {
      throw new NotFoundException('预约不存在');
    }

    return {
      success: true,
      actualLeaveTime: updated[0].actualLeaveTime.toISOString(),
    };
  }

  private buildWhereConditions(params: {
    status?: string;
    visitorName?: string;
    visiteeName?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const conditions: any[] = [];
    if (params.status) {
      conditions.push(eq(appointment.status, params.status));
    }
    if (params.visitorName) {
      conditions.push(like(appointment.visitorName, `%${params.visitorName}%`));
    }
    if (params.visiteeName) {
      conditions.push(like(visitee.name, `%${params.visiteeName}%`));
    }
    if (params.startDate) {
      conditions.push(gte(appointment.expectedVisitTime, new Date(params.startDate)));
    }
    if (params.endDate) {
      const end = new Date(params.endDate);
      end.setDate(end.getDate() + 1);
      conditions.push(lt(appointment.expectedVisitTime, end));
    }
    return conditions;
  }
}
