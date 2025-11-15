import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { HttpExceptionFilter } from './exceptions/http-exception.filter';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { PlanGuard } from './guards/plan.guard';
import { SubscriptionGuard } from './guards/subscription.guard';
import { SubscriptionCronService } from './cron/subscription.cron';
import { UsersService } from '../users/users.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: APP_FILTER,

      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,

      useClass: LoggingInterceptor,
    },
    PlanGuard,
    SubscriptionGuard,
    SubscriptionCronService,
    UsersService,
  ],
  exports: [PlanGuard, SubscriptionGuard],
})
export class CommonModule {}
