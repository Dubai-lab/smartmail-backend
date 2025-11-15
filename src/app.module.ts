import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PlansModule } from './plans/plans.module';
import { TemplatesModule } from './templates/templates.module';
import { SmtpModule } from './smtp/smtp.module';
import { ApikeysModule } from './apikeys/apikeys.module';
import { MailModule } from './mail/mail.module';
import { PaymentsModule } from './payments/payments.module';
import { LogsModule } from './logs/logs.module';
import { SettingsModule } from './settings/settings.module';
import { ContactsModule } from './contacts/contacts.module';
import { AdminModule } from './admin/admin.module';
import { BlogModule } from './blog/blog.module';
import { AdminBlogModule } from './admin/blog/admin.blog.module';
import { BannerModule } from './banner/banner.module';

@Module({
  imports: [
    PrismaModule,
    CommonModule,
    AuthModule,
    UsersModule,
    PlansModule,
    TemplatesModule,
    SmtpModule,
    ApikeysModule,
    MailModule,
    PaymentsModule,
    LogsModule,
    SettingsModule,
    ContactsModule,
    AdminModule,
    BlogModule,
    AdminBlogModule,
    BannerModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
