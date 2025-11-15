import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from '../../users/users.service';

@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(private usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { user } = context.switchToHttp().getRequest();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const userId = user?.id;

    if (!userId) {
      throw new ForbiddenException('User not authenticated');
    }

    const userData = await this.usersService.findById(userId);

    // Allow FREE plan users
    if (userData.plan?.type === 'FREE') {
      return true;
    }

    // Check subscription status for paid plans
    if (!userData.isSubscriptionActive) {
      throw new ForbiddenException(
        'Your subscription is inactive. Please renew your subscription to continue using this feature.',
      );
    }

    // Check if subscription has expired
    if (userData.subscriptionEnd && userData.subscriptionEnd < new Date()) {
      throw new ForbiddenException(
        'Your subscription has expired. Please renew your subscription to continue using this feature.',
      );
    }

    return true;
  }
}
