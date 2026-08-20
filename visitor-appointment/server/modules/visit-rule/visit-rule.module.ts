import { Module } from '@nestjs/common';
import { DatabaseModule } from '@server/database/database.module';
import { VisitRuleController, VisitRuleAdminController } from './visit-rule.controller';
import { VisitRuleService } from './visit-rule.service';

@Module({
  imports: [DatabaseModule],
  controllers: [VisitRuleController, VisitRuleAdminController],
  providers: [VisitRuleService],
  exports: [VisitRuleService],
})
export class VisitRuleModule {}
