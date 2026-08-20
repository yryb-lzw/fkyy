import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';

import { VisiteeService } from './visitee.service';
import type {
  VisiteeListResponse,
  VisiteeOptionListResponse,
  VisiteeCreateRequest,
  VisiteeUpdateRequest,
} from '@shared/visitee';

@Controller('api/visitees')
export class VisiteeController {
  constructor(private readonly visiteeService: VisiteeService) {}

  @Get('options')
  async getOptions(): Promise<VisiteeOptionListResponse> {
    const items = await this.visiteeService.getOptions();
    return { items };
  }
}

@Controller('api/admin/visitees')
export class VisiteeAdminController {
  constructor(private readonly visiteeService: VisiteeService) {}

  @Get()
  async getList(
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
    @Query('keyword') keyword?: string,
  ): Promise<VisiteeListResponse> {
    const pageNum = parseInt(page, 10) || 1;
    const size = parseInt(pageSize, 10) || 20;
    return this.visiteeService.getList(pageNum, size, keyword);
  }

  @Get(':id')
  async getDetail(@Param('id') id: string) {
    return this.visiteeService.getById(id);
  }

  @Post()
  async create(@Body() body: VisiteeCreateRequest) {
    return this.visiteeService.create(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: VisiteeUpdateRequest) {
    const success = await this.visiteeService.update(id, body);
    return { success };
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    const success = await this.visiteeService.delete(id);
    return { success };
  }
}
