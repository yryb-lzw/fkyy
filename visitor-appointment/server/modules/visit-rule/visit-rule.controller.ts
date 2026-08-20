import { Controller, Get, Put, Body } from '@nestjs/common';
import { VisitRuleService } from './visit-rule.service';
import type { VisitRule, VisitRuleUpdateRequest } from '@shared/visit-rule';

@Controller('api/visit-rules')
export class VisitRuleController {
  constructor(private readonly visitRuleService: VisitRuleService) {}

  @Get()
  async get(): Promise<VisitRule> {
    return this.visitRuleService.get();
  }
}

@Controller('api/admin/visit-rules')
export class VisitRuleAdminController {
  constructor(private readonly visitRuleService: VisitRuleService) {}

  @Get()
  async get(): Promise<VisitRule> {
    return this.visitRuleService.get();
  }

  @Put()
  async update(@Body() body: VisitRuleUpdateRequest) {
    const success = await this.visitRuleService.update(body);
    return { success };
  }
}
