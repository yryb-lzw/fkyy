import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE_DATABASE } from '@server/database/database.module';
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { eq, desc, count, sql, and, gte, lt } from 'drizzle-orm';

import { appointment, visitee, visitRule } from '@server/database/tables';
import type {
  Appointment,
  AppointmentCreateRequest,
  AppointmentCreateResponse,
  AppointmentQueryResult,
  AppointmentStatus,
} from '@shared/appointment';

@Injectable()
export class AppointmentService {
  private readonly logger = new Logger(AppointmentService.name);

  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async create(data: AppointmentCreateRequest): Promise<AppointmentCreateResponse> {
    if (!data.visitorName) {
      throw new BadRequestException('访客姓名不能为空');
    }
    if (!data.idCard || !/^\d{17}[\dXx]$/.test(data.idCard)) {
      throw new BadRequestException('请输入正确的身份证号');
    }
    if (!data.phone || !/^1[3-9]\d{9}$/.test(data.phone)) {
      throw new BadRequestException('请输入正确的手机号');
    }
    if (!data.visiteeId) {
      throw new BadRequestException('请选择被访人');
    }
    if (!data.purpose) {
      throw new BadRequestException('请填写来访事由');
    }
    if (!data.expectedVisitTime) {
      throw new BadRequestException('请选择预计来访时间');
    }
    if (data.companionCount < 0) {
      throw new BadRequestException('随行人数不能小于0');
    }

    const [visiteeRow] = await this.db
      .select()
      .from(visitee)
      .where(eq(visitee.id, data.visiteeId))
      .limit(1);
    if (!visiteeRow || visiteeRow.status !== 'active') {
      throw new BadRequestException('被访人不存在或已停用');
    }

    const [ruleRow] = await this.db.select().from(visitRule).limit(1);
    if (ruleRow) {
      if (data.companionCount > ruleRow.maxCompanions) {
        throw new BadRequestException(`随行人数不能超过${ruleRow.maxCompanions}人`);
      }

      const expected = new Date(data.expectedVisitTime);
      const now = new Date();
      const maxDate = new Date();
      maxDate.setDate(maxDate.getDate() + ruleRow.maxAdvanceDays);
      maxDate.setHours(23, 59, 59, 999);
      if (expected > maxDate) {
        throw new BadRequestException(`最多可提前${ruleRow.maxAdvanceDays}天预约`);
      }

      const startTime = ruleRow.visitStartTime.split(':');
      const endTime = ruleRow.visitEndTime.split(':');
      const startMinutes = parseInt(startTime[0], 10) * 60 + parseInt(startTime[1], 10);
      const endMinutes = parseInt(endTime[0], 10) * 60 + parseInt(endTime[1], 10);

      const timeStr = typeof data.expectedVisitTime === 'string'
        ? data.expectedVisitTime
        : new Date(data.expectedVisitTime).toISOString();
      const timeMatch = timeStr.match(/T(\d{2}):(\d{2})/);
      let visitMinutes: number;
      if (timeMatch) {
        visitMinutes = parseInt(timeMatch[1], 10) * 60 + parseInt(timeMatch[2], 10);
      } else {
        const expected = new Date(data.expectedVisitTime);
        visitMinutes = expected.getHours() * 60 + expected.getMinutes();
      }
      if (visitMinutes < startMinutes || visitMinutes > endMinutes) {
        throw new BadRequestException(
          `来访时间需在${ruleRow.visitStartTime}-${ruleRow.visitEndTime}之间`,
        );
      }

      const dayStart = new Date(expected);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const [countResult] = await this.db
        .select({ count: count() })
        .from(appointment)
        .where(and(
          gte(appointment.expectedVisitTime, dayStart),
          lt(appointment.expectedVisitTime, dayEnd),
          sql`${appointment.status} <> 'cancelled'`,
        ));
      const todayCount = Number(countResult.count);
      if (todayCount >= ruleRow.dailyMaxVisitors) {
        throw new ConflictException('当日预约名额已满，请选择其他日期');
      }
    }

    const appointmentNo = this.generateAppointmentNo();

    const [row] = await this.db.insert(appointment).values({
      appointmentNo,
      visitorName: data.visitorName,
      idCard: data.idCard,
      phone: data.phone,
      visiteeId: data.visiteeId,
      purpose: data.purpose,
      expectedVisitTime: new Date(data.expectedVisitTime),
      companionCount: data.companionCount,
      status: 'pending',
    }).returning();

    return {
      id: row.id,
      appointmentNo: row.appointmentNo,
      status: row.status as AppointmentStatus,
    };
  }

  async queryByNoAndPhone(appointmentNo: string, phone: string): Promise<AppointmentQueryResult> {
    const [row] = await this.db
      .select({
        id: appointment.id,
        appointmentNo: appointment.appointmentNo,
        visitorName: appointment.visitorName,
        status: appointment.status,
        purpose: appointment.purpose,
        expectedVisitTime: appointment.expectedVisitTime,
        companionCount: appointment.companionCount,
        visiteeName: visitee.name,
        visiteeDepartment: visitee.department,
      })
      .from(appointment)
      .leftJoin(visitee, eq(appointment.visiteeId, visitee.id))
      .where(and(
        eq(appointment.appointmentNo, appointmentNo),
        eq(appointment.phone, phone),
      ))
      .limit(1);

    if (!row) {
      throw new NotFoundException('未找到预约记录');
    }

    return {
      id: row.id,
      appointmentNo: row.appointmentNo,
      status: row.status as AppointmentStatus,
      visitorName: row.visitorName,
      visiteeName: row.visiteeName ?? '',
      visiteeDepartment: row.visiteeDepartment ?? '',
      purpose: row.purpose,
      expectedVisitTime: row.expectedVisitTime.toISOString(),
      companionCount: row.companionCount,
    };
  }

  async getCredential(id: string): Promise<AppointmentQueryResult & {
    actualArrivalTime?: string;
    actualLeaveTime?: string;
    rejectReason?: string;
  }> {
    const [row] = await this.db
      .select({
        id: appointment.id,
        appointmentNo: appointment.appointmentNo,
        visitorName: appointment.visitorName,
        status: appointment.status,
        purpose: appointment.purpose,
        expectedVisitTime: appointment.expectedVisitTime,
        companionCount: appointment.companionCount,
        visiteeName: visitee.name,
        visiteeDepartment: visitee.department,
        actualArrivalTime: appointment.actualArrivalTime,
        actualLeaveTime: appointment.actualLeaveTime,
        rejectReason: appointment.rejectReason,
      })
      .from(appointment)
      .leftJoin(visitee, eq(appointment.visiteeId, visitee.id))
      .where(eq(appointment.id, id))
      .limit(1);

    if (!row) {
      throw new NotFoundException('凭证不存在');
    }

    return {
      id: row.id,
      appointmentNo: row.appointmentNo,
      status: row.status as AppointmentStatus,
      visitorName: row.visitorName,
      visiteeName: row.visiteeName ?? '',
      visiteeDepartment: row.visiteeDepartment ?? '',
      purpose: row.purpose,
      expectedVisitTime: row.expectedVisitTime.toISOString(),
      companionCount: row.companionCount,
      actualArrivalTime: row.actualArrivalTime
        ? row.actualArrivalTime.toISOString()
        : undefined,
      actualLeaveTime: row.actualLeaveTime
        ? row.actualLeaveTime.toISOString()
        : undefined,
      rejectReason: row.rejectReason ?? undefined,
    };
  }

  private generateAppointmentNo(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(100000 + Math.random() * 900000);
    return `V${year}${month}${day}${random}`;
  }
}
