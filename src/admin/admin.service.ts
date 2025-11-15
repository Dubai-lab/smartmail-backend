import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const [
      totalUsers,
      activeSMTPConfigs,
      emailsSentThisMonth,
      totalEmailsSent,
      systemLogs,
      totalRevenueAgg,
      totalPlans,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.sMTPConfig.count(),
      this.prisma.emailLog.count({
        where: {
          sentAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      this.prisma.emailLog.count(),
      this.prisma.systemLog.count(),
      this.prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: 'SUCCESS' },
      }),
      this.prisma.plan.count(),
    ]);

    return {
      totalUsers,
      activeSMTPConfigs,
      emailsSentThisMonth,
      totalEmailsSent,
      systemLogs,
      totalRevenue: totalRevenueAgg._sum.amount ?? 0,
      totalPlans,
    };
  }
}
