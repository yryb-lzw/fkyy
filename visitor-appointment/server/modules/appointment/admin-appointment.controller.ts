import { Controller, Get, Put, Param, Query, Body, Req } from '@nestjs/common';
import type { Request } from 'express';

import { AdminAppointmentService } from './admin-appointment.service';
import type {
  AppointmentListResponse,
  AppointmentApproveRequest,
  AppointmentApproveResponse,
  CheckInResponse,
  CheckOutResponse,
  VisitRecordListResponse,
} from '@shared/appointment';

@Controller('api/admin/appointments')
export class AdminAppointmentController {
  constructor(private readonly adminAppointmentService: AdminAppointmentService) {}

  @Get()
  async getList(
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
    @Query('status') status?: string,
    @Query('visitorName') visitorName?: string,
    @Query('visiteeName') visiteeName?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<AppointmentListResponse> {
    return this.adminAppointmentService.getList({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      status,
      visitorName,
      visiteeName,
      startDate,
      endDate,
    });
  }

  @Get(':id')
  async getDetail(@Param('id') id: string) {
    return this.adminAppointmentService.getDetail(id);
  }

  @Put(':id/approve')
  async approve(
    @Param('id') id: string,
    @Body() body: AppointmentApproveRequest,
    @Req() req: Request,
  ): Promise<AppointmentApproveResponse> {
    const userId = req.headers['x-user-id'] as string | undefined;
    return this.adminAppointmentService.approve(
      id,
      body.approved,
      body.rejectReason,
      userId,
    );
  }

  @Put(':id/check-in')
  async checkIn(@Param('id') id: string): Promise<CheckInResponse> {
    return this.adminAppointmentService.checkIn(id);
  }

  @Put(':id/check-out')
  async checkOut(@Param('id') id: string): Promise<CheckOutResponse> {
    return this.adminAppointmentService.checkOut(id);
  }
}

@Controller('api/admin/visit-records')
export class VisitRecordController {
  constructor(private readonly adminAppointmentService: AdminAppointmentService) {}

  @Get()
  async getList(
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
    @Query('status') status?: string,
    @Query('visitorName') visitorName?: string,
    @Query('visiteeName') visiteeName?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<VisitRecordListResponse> {
    return this.adminAppointmentService.getList({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      status,
      visitorName,
      visiteeName,
      startDate,
      endDate,
    });
  }
}
