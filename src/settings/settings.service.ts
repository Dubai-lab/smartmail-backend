import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingDto } from './dto/update-setting.dto';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.setting.findMany();
  }

  async findOne(id: string) {
    const setting = await this.prisma.setting.findUnique({
      where: { id },
    });

    if (!setting) {
      throw new NotFoundException('Setting not found');
    }

    return setting;
  }

  async update(id: string, updateSettingDto: UpdateSettingDto) {
    const setting = await this.findOne(id);

    return this.prisma.setting.update({
      where: { id },
      data: updateSettingDto,
    });
  }

  async getSystemSettings() {
    // Get the first (and likely only) setting record
    const settings = await this.prisma.setting.findFirst();
    return settings;
  }

  async updateSystemSettings(updateSettingDto: UpdateSettingDto) {
    // Update the first (and likely only) setting record
    const settings = await this.prisma.setting.findFirst();

    if (!settings) {
      throw new NotFoundException('System settings not found');
    }

    return this.prisma.setting.update({
      where: { id: settings.id },
      data: updateSettingDto,
    });
  }

  async toggleMaintenanceMode() {
    const settings = await this.prisma.setting.findFirst();

    if (!settings) {
      throw new NotFoundException('System settings not found');
    }

    return this.prisma.setting.update({
      where: { id: settings.id },
      data: {
        maintenanceMode: !settings.maintenanceMode,
      },
    });
  }
}
