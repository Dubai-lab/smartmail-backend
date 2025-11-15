import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getDashboardStats(userId: string) {
    const [
      smtpCount,
      templateCount,
      apiKeyCount,
      emailLogCount,
      recentLogs,
      emailActivity,
      systemSettings,
    ] = await Promise.all([
      this.prisma.sMTPConfig.count({ where: { userId } }),
      this.prisma.template.count({ where: { userId } }),
      this.prisma.aPIKey.count({ where: { userId } }),
      this.prisma.emailLog.count({
        where: {
          userId,
          sentAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      this.prisma.systemLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.getEmailActivityData(userId),
      this.prisma.setting.findFirst(),
    ]);

    return {
      smtp: smtpCount,
      templates: templateCount,
      apiKeys: apiKeyCount,
      emailsSent: emailLogCount,
      recentActivity: recentLogs,
      emailActivity,
      maintenanceMode: systemSettings?.maintenanceMode || false,
      maintenanceMsg: systemSettings?.maintenanceMsg || '',
    };
  }

  async getEmailActivityData(userId: string) {
    const now = new Date();
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date(now);
      date.setDate(now.getDate() - (29 - i));
      return date;
    });

    const activityData = await Promise.all(
      last30Days.map(async (date) => {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const count = await this.prisma.emailLog.count({
          where: {
            userId,
            sentAt: {
              gte: startOfDay,
              lte: endOfDay,
            },
          },
        });

        return {
          date: date.toISOString().split('T')[0],
          emails: count,
        };
      }),
    );

    return activityData;
  }
}
