import { Controller, Get, Patch, Body, UseGuards, Post } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  findAll() {
    return this.settingsService.findAll();
  }

  @Get('system')
  getSystemSettings() {
    return this.settingsService.getSystemSettings();
  }

  @Patch('system')
  updateSystemSettings(@Body() updateSettingDto: UpdateSettingDto) {
    return this.settingsService.updateSystemSettings(updateSettingDto);
  }

  @Post('maintenance/toggle')
  toggleMaintenanceMode() {
    return this.settingsService.toggleMaintenanceMode();
  }
}
