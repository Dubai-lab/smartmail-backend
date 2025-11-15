import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UsersService } from '../../users/users.service';

export enum PlanLimitType {
  EMAIL = 'email',
  TEMPLATE = 'template',
  SMTP = 'smtp',
}

@Injectable()
export class PlanGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const limitType = this.reflector.getAllAndOverride<PlanLimitType>(
      'planLimit',
      [context.getHandler(), context.getClass()],
    );

    if (!limitType) {
      return true;
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { user } = context.switchToHttp().getRequest();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const userId = user.id;

    // First check subscription status for paid plans
    const userData = await this.usersService.findById(userId);

    // For paid plans, check subscription status
    if (userData.plan?.type !== 'FREE') {
      if (!userData.isSubscriptionActive) {
        throw new ForbiddenException(
          'Your subscription is inactive. Please renew your subscription to continue using this feature.',
        );
      }

      if (userData.subscriptionEnd && userData.subscriptionEnd < new Date()) {
        throw new ForbiddenException(
          'Your subscription has expired. Please renew your subscription to continue using this feature.',
        );
      }
    }

    const canProceed = await this.checkPlanLimit(userId, limitType);

    if (!canProceed) {
      const message = await this.getLimitExceededMessage(userId, limitType);
      throw new ForbiddenException(message);
    }

    return true;
  }

  private async checkPlanLimit(
    userId: string,
    limitType: PlanLimitType,
  ): Promise<boolean> {
    const userStats = await this.usersService.getUserStats(userId);

    switch (limitType) {
      case PlanLimitType.EMAIL:
        return (
          userStats.stats.emailsSentThisMonth <
          userStats.stats.planLimits.emailLimit
        );
      case PlanLimitType.TEMPLATE:
        return (
          userStats.stats.templates < userStats.stats.planLimits.templatesLimit
        );
      case PlanLimitType.SMTP:
        return (
          userStats.stats.smtpConfigs < userStats.stats.planLimits.smtpLimit
        );
      default:
        return true;
    }
  }

  private async getLimitExceededMessage(
    userId: string,
    limitType: PlanLimitType,
  ): Promise<string> {
    const userStats = await this.usersService.getUserStats(userId);

    switch (limitType) {
      case PlanLimitType.EMAIL:
        return `Email limit exceeded. You have sent ${userStats.stats.emailsSentThisMonth} emails this month out of ${userStats.stats.planLimits.emailLimit} allowed. Upgrade your plan to send more emails.`;
      case PlanLimitType.TEMPLATE:
        return `Template limit exceeded. You have ${userStats.stats.templates} templates out of ${userStats.stats.planLimits.templatesLimit} allowed. Delete some templates or upgrade your plan to create more.`;
      case PlanLimitType.SMTP:
        return `SMTP configuration limit exceeded. You have ${userStats.stats.smtpConfigs} SMTP configs out of ${userStats.stats.planLimits.smtpLimit} allowed. Delete unused SMTP configs or upgrade your plan to add more.`;
      default:
        return `Plan limit exceeded for ${limitType as string}`;
    }
  }
}
