import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendMailDto } from './dto/send-mail.dto';
import * as nodemailer from 'nodemailer';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class MailService {
  constructor(private prisma: PrismaService, private logsService: LogsService) {}

  async sendMail(sendMailDto: SendMailDto) {
    const { apiKey, recipient, templateId, subject, html, variables, type } =
      sendMailDto;

    // Validate API key

    const apiKeyRecord = await this.prisma.aPIKey.findUnique({
      where: { key: apiKey },
      include: {
        smtp: true,
        user: {
          include: {
            plan: true,
          },
        },
      },
    });

    if (!apiKeyRecord || !apiKeyRecord.isActive) {
      throw new BadRequestException('Invalid or inactive API key');
    }

    // Check subscription status for paid plans

    if (apiKeyRecord.user.plan && apiKeyRecord.user.plan.type !== 'FREE') {
      if (!apiKeyRecord.user.isSubscriptionActive) {
        throw new ForbiddenException(
          'Your subscription has expired. Please renew your subscription to continue sending emails.',
        );
      }

      // Check if subscription has expired

      if (
        apiKeyRecord.user.subscriptionEnd &&
        apiKeyRecord.user.subscriptionEnd < new Date()
      ) {
        throw new ForbiddenException(
          'Your subscription has expired. Please renew your subscription to continue sending emails.',
        );
      }
    }

    // Check plan limits

    const emailCount = await this.prisma.emailLog.count({
      where: {
        userId: apiKeyRecord.userId,
        sentAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1), // Current month
        },
      },
    });

    if (
      apiKeyRecord.user.plan &&
      emailCount >= apiKeyRecord.user.plan.emailLimit
    ) {
      throw new ForbiddenException('Email limit exceeded for your plan');
    }

    // Get template if provided
    let template: any = null;
    if (templateId) {
      template = await this.prisma.template.findUnique({
        where: { id: templateId },
      });

      if (!template) {
        throw new NotFoundException('Template not found');
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (template.userId !== apiKeyRecord.userId) {
        throw new ForbiddenException('Access denied to template');
      }
    }

    // Prepare email content
    let emailSubject = subject || '';
    let emailHtml = html || '';
    let generatedOTP: string | undefined;

    if (template) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      emailSubject = template.subject;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      emailHtml = template.html;

      // Replace variables
      if (variables) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        template.variables.forEach((variable) => {
          const placeholder = `{{${variable}}}`;
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          const value = variables[variable] || '';
          emailHtml = emailHtml.replace(new RegExp(placeholder, 'g'), value);
          emailSubject = emailSubject.replace(
            new RegExp(placeholder, 'g'),
            value,
          );
        });
      } else {
        // If no variables provided, check for OTP in template content and generate if needed
        const otpRegex = /\{\{OTP\}\}/g;
        if (otpRegex.test(emailHtml) || otpRegex.test(emailSubject)) {
          generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
          const placeholder = '{{OTP}}';
          emailHtml = emailHtml.replace(
            new RegExp(placeholder, 'g'),
            generatedOTP,
          );
          emailSubject = emailSubject.replace(
            new RegExp(placeholder, 'g'),
            generatedOTP,
          );
        }
      }
    }

    // Create transporter

    const transporter = nodemailer.createTransport({
      host: apiKeyRecord.smtp.host,
      port: apiKeyRecord.smtp.port,
      secure: apiKeyRecord.smtp.port === 465,
      auth: {
        user: apiKeyRecord.smtp.email,
        pass: apiKeyRecord.smtp.appPassword,
      },
    });

    try {
      // Send email

      const info = await transporter.sendMail({
        from: apiKeyRecord.smtp.email,
        to: recipient,
        subject: emailSubject,
        html: emailHtml,
      });

      // Log email

      const emailLog = await this.prisma.emailLog.create({
        data: {
          userId: apiKeyRecord.userId,
          apiKeyId: apiKeyRecord.id,
          smtpId: apiKeyRecord.smtpId,
          templateId: templateId || null,
          recipient,
          subject: emailSubject,
          type: type || 'WELCOME', // Use provided type or default to WELCOME for welcome emails
          status: 'SENT',
        },
      });

      // Log success (non-blocking)
      this.logsService
        .createSystemLog(apiKeyRecord.userId, 'SMTP', 'EMAIL_SENT', `To=${recipient}, apiKeyId=${apiKeyRecord.id}, smtpId=${apiKeyRecord.smtpId}, templateId=${templateId ?? 'N/A'}`)
        .catch(() => void 0);

      return {
        success: true,
        messageId: info.messageId,
        emailLogId: emailLog.id,
        generatedOTP,
      };
    } catch (error) {
      // Log failed email

      await this.prisma.emailLog.create({
        data: {
          userId: apiKeyRecord.userId,
          apiKeyId: apiKeyRecord.id,
          smtpId: apiKeyRecord.smtpId,
          templateId: templateId || null,
          recipient,
          subject: emailSubject,
          type: type || 'WELCOME',
          status: 'FAILED',
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          error: error.message,
        },
      });

      // Log failure (non-blocking)
      this.logsService
        .createSystemLog(apiKeyRecord.userId, 'SMTP', 'EMAIL_FAILED', `To=${recipient}, error=${String((error as any)?.message ?? error)}`)
        .catch(() => void 0);

      throw new BadRequestException('Failed to send email');
    }
  }
}
