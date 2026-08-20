import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { GlobalExceptionFilter } from './common/filters/exception.filter';
import { DatabaseModule } from './database/database.module';
import { ViewModule } from './modules/view/view.module';
import { VisiteeModule } from './modules/visitee/visitee.module';
import { VisitRuleModule } from './modules/visit-rule/visit-rule.module';
import { AppointmentModule } from './modules/appointment/appointment.module';
import { StatisticsModule } from './modules/statistics/statistics.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    VisiteeModule,
    VisitRuleModule,
    AppointmentModule,
    StatisticsModule,
    ViewModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class StandaloneAppModule {}
