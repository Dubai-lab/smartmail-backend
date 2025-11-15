import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { LogsService } from '../logs/logs.service';
import { SettingsService } from '../settings/settings.service';
import { PaymentsService } from '../payments/payments.service';
import { PlansService } from '../plans/plans.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly logsService: LogsService,
    private readonly settingsService: SettingsService,
    private readonly paymentsService: PaymentsService,
    private readonly plansService: PlansService,
  ) {}

  @Get('users')
  async getUsers() {
    return this.usersService.getAllUsers();
  }

  @Get('logs')
  async getLogs() {
    return this.logsService.findAll();
  }

  @Get('settings')
  async getSettings() {
    return this.settingsService.getSystemSettings();
  }

  @Patch('settings')
  async updateSettings(@Body() data: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const result = await this.settingsService.updateSystemSettings(data);
    // Log settings update (non-blocking)
    this.logsService
      .createSystemLog(
        null,
        'SYSTEM',
        'SETTINGS_UPDATED',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        `Updated fields: ${Object.keys(data).join(', ')}`,
      )
      .catch(() => void 0);
    return result;
  }

  @Patch('users/:id')
  async updateUser(@Param('id') id: string, @Body() data: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.usersService.updateUser(id, data);
  }

  @Patch('users/:id/suspend')
  async suspendUser(@Param('id') id: string) {
    const res = await this.usersService.suspendUser(id);
    this.logsService
      .createSystemLog(id, 'SECURITY', 'USER_SUSPENDED', `User ${id} suspended`)
      .catch(() => void 0);
    return res;
  }

  @Patch('users/:id/activate')
  async activateUser(@Param('id') id: string) {
    const res = await this.usersService.activateUser(id);
    this.logsService
      .createSystemLog(id, 'SECURITY', 'USER_ACTIVATED', `User ${id} activated`)
      .catch(() => void 0);
    return res;
  }

  @Patch('users/:id/plan')
  async changeUserPlan(
    @Param('id') id: string,
    @Body() data: { planId: string },
  ) {
    const res = await this.usersService.changeUserPlan(id, data.planId);
    this.logsService
      .createSystemLog(
        id,
        'SYSTEM',
        'USER_PLAN_CHANGED',
        `User ${id} -> plan ${data.planId}`,
      )
      .catch(() => void 0);
    return res;
  }

  @Get('payments')
  async getPayments() {
    return this.paymentsService.findAllAdmin();
  }

  @Post('plans')
  async createPlan(@Body() data: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.plansService.create(data);
  }

  @Patch('plans/:id')
  async updatePlan(@Param('id') id: string, @Body() data: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.plansService.update(id, data);
  }

  @Delete('plans/:id')
  async deletePlan(@Param('id') id: string) {
    return this.plansService.remove(id);
  }
}
