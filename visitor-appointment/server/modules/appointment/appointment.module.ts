import { Module } from '@nestjs/common';
import { DatabaseModule } from '@server/database/database.module';
import { AppointmentController } from './appointment.controller';
import { AdminAppointmentController, VisitRecordController } from './admin-appointment.controller';
import { AppointmentService } from './appointment.service';
import { AdminAppointmentService } from './admin-appointment.service';

@Module({
  imports: [DatabaseModule],
  controllers: [AppointmentController, AdminAppointmentController, VisitRecordController],
  providers: [AppointmentService, AdminAppointmentService],
  exports: [AppointmentService, AdminAppointmentService],
})
export class AppointmentModule {}
