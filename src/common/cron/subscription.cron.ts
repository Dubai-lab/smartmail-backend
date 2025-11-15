import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SubscriptionCronService {
  constructor(private prisma: PrismaService) {}

  // Run daily at midnight to check for expired subscriptions
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleExpiredSubscriptions() {
    console.log('Running subscription expiry check...');

    try {
      const now = new Date();

      // Find users with expired subscriptions
      const expiredUsers = await this.prisma.user.findMany({
        where: {
          subscriptionEnd: {
            lt: now, // Less than current time
          },
          isSubscriptionActive: true,
          plan: {
            type: {
              not: 'FREE',
            },
          },
        },
        include: {
          plan: true,
        },
      });

      if (expiredUsers.length > 0) {
        console.log(`Found ${expiredUsers.length} expired subscriptions`);

        // Deactivate expired subscriptions
        await this.prisma.user.updateMany({
          where: {
            id: {
              in: expiredUsers.map((user) => user.id),
            },
          },
          data: {
            isSubscriptionActive: false,
          },
        });

        // Log the deactivation
        for (const user of expiredUsers) {
          console.log(
            `Deactivated subscription for user ${user.email} (plan: ${user.plan?.name})`,
          );
        }
      } else {
        console.log('No expired subscriptions found');
      }
    } catch (error) {
      console.error('Error in subscription expiry check:', error);
    }
  }

  // Run every hour to check for subscriptions that should be reactivated
  // (in case webhook processing failed)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  @Cron(CronExpression.EVERY_HOUR)
  async handleSubscriptionReactivation() {
    console.log('Running subscription reactivation check...');

    try {
      const now = new Date();

      // Find users with inactive subscriptions that should be active
      // (subscription end date is in the future but marked as inactive)
      const usersToReactivate = await this.prisma.user.findMany({
        where: {
          subscriptionEnd: {
            gt: now, // Greater than current time
          },
          isSubscriptionActive: false,
          subscriptionId: {
            not: null,
          },
          plan: {
            type: {
              not: 'FREE',
            },
          },
        },
      });

      if (usersToReactivate.length > 0) {
        console.log(
          `Found ${usersToReactivate.length} subscriptions to reactivate`,
        );

        await this.prisma.user.updateMany({
          where: {
            id: {
              in: usersToReactivate.map((user) => user.id),
            },
          },
          data: {
            isSubscriptionActive: true,
          },
        });

        for (const user of usersToReactivate) {
          console.log(`Reactivated subscription for user ${user.email}`);
        }
      } else {
        console.log('No subscriptions to reactivate');
      }
    } catch (error) {
      console.error('Error in subscription reactivation check:', error);
    }
  }
}
