import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { LogsService } from './logs.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { User } from '../common/decorators/user.decorator';
import { LogType } from '@prisma/client';

@Controller('logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  @Roles('ADMIN')
  findAll(@Query('userId') userId?: string) {
    return this.logsService.findAll(userId);
  }

  @Get('type')
  @Roles('ADMIN')
  findByType(@Query('type') type: LogType, @Query('userId') userId?: string) {
    return this.logsService.findByType(type, userId);
  }

  @Get('activity')
  getUserActivity(@User() user: any) {
    return this.logsService.getUserActivity(user.id);
  }

  @Get('stats')
  @Roles('ADMIN')
  getSystemStats() {
    return this.logsService.getSystemStats();
  }
}
