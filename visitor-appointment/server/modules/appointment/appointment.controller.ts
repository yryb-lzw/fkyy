import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import type {
  AppointmentCreateRequest,
  AppointmentCreateResponse,
  AppointmentQueryResult,
} from '@shared/appointment';

@Controller('api/appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Post()
  async create(@Body() body: AppointmentCreateRequest): Promise<AppointmentCreateResponse> {
    return this.appointmentService.create(body);
  }

  @Get('query')
  async query(
    @Query('appointmentNo') appointmentNo: string,
    @Query('phone') phone: string,
  ): Promise<AppointmentQueryResult> {
    return this.appointmentService.queryByNoAndPhone(appointmentNo, phone);
  }

  @Get(':id/credential')
  async getCredential(@Param('id') id: string): Promise<AppointmentQueryResult & {
    actualArrivalTime?: string;
    actualLeaveTime?: string;
    rejectReason?: string;
  }> {
    return this.appointmentService.getCredential(id);
  }
}
