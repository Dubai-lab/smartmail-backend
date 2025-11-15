import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LogType } from '@prisma/client';

@Injectable()
export class LogsService {
  constructor(private prisma: PrismaService) {}

  async createSystemLog(
    userId: string | null,
    type: LogType,
    action: string,
    details: string,
  ) {
    return this.prisma.systemLog.create({
      data: {
        userId,
        type,
        action,
        details,
      },
    });
  }

  async findAll(userId?: string) {
    return this.prisma.systemLog.findMany({
      where: userId ? { userId } : {},
      include: {
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByType(type: LogType, userId?: string) {
    return this.prisma.systemLog.findMany({
      where: {
        type,
        ...(userId && { userId }),
      },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getUserActivity(userId: string) {
    return this.prisma.systemLog.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50, // Last 50 activities
    });
  }

  async getSystemStats() {
    const totalLogs = await this.prisma.systemLog.count();
    const apiLogs = await this.prisma.systemLog.count({
      where: { type: 'API' },
    });
    const smtpLogs = await this.prisma.systemLog.count({
      where: { type: 'SMTP' },
    });
    const securityLogs = await this.prisma.systemLog.count({
      where: { type: 'SECURITY' },
    });

    return {
      totalLogs,
      apiLogs,
      smtpLogs,
      securityLogs,
    };
  }
}
