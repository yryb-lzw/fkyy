import { Module } from '@nestjs/common';
import { DatabaseModule } from '@server/database/database.module';
import { VisiteeController, VisiteeAdminController } from './visitee.controller';
import { VisiteeService } from './visitee.service';

@Module({
  imports: [DatabaseModule],
  controllers: [VisiteeController, VisiteeAdminController],
  providers: [VisiteeService],
  exports: [VisiteeService],
})
export class VisiteeModule {}
