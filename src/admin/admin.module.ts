import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { UsersModule } from '../users/users.module';
import { LogsModule } from '../logs/logs.module';
import { SettingsModule } from '../settings/settings.module';
import { PaymentsModule } from '../payments/payments.module';
import { PlansModule } from '../plans/plans.module';
import { AdminBlogModule } from './blog/admin.blog.module';

@Module({
  imports: [
    UsersModule,
    LogsModule,
    SettingsModule,
    PaymentsModule,
    PlansModule,
    AdminBlogModule,
  ],
  controllers: [AdminController],
})
export class AdminModule {}
