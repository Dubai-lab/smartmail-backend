import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { EmailType } from '../mail/dto/send-mail.dto';
import { RegisterDto } from './dto/register.dto';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
    private logsService: LogsService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { plan: true },
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  async login(user: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const payload = { email: user.email, sub: user.id, role: user.role };
    const result = {
      access_token: this.jwtService.sign(payload),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      user,
    };

    // Fire and forget log; do not block login
    this.logsService
      .createSystemLog(user.id, 'SECURITY', 'LOGIN_SUCCESS', `User ${user.email} logged in`)
      .catch(() => void 0);

    return result;
  }

  async register(registerDto: RegisterDto) {
    const { name, email, password, skipLogin = false, planId } = registerDto;

    // Check if user exists

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Determine which plan to assign
    let assignedPlanId = planId;
    if (!assignedPlanId) {
      // If no plan specified, use free plan
      const freePlan = await this.prisma.plan.findFirst({
        where: { type: 'FREE' },
      });
      assignedPlanId = freePlan?.id;
    } else {
      // Verify the plan exists
      const selectedPlan = await this.prisma.plan.findUnique({
        where: { id: planId },
      });
      if (!selectedPlan) {
        throw new UnauthorizedException('Invalid plan selected');
      }
    }

    // Create user

    const user = await this.prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,

        planId: assignedPlanId,
      },
      include: { plan: true },
    });

    // Log registration (non-blocking)
    this.logsService
      .createSystemLog(user.id, 'SECURITY', 'USER_REGISTERED', `User ${user.email} registered with plan ${user.plan?.name ?? 'FREE'}`)
      .catch(() => void 0);

    // Try to send welcome email if configured, non-blocking
    try {
      const welcomeApiKey = process.env.WELCOME_EMAIL_API_KEY;
      const welcomeTemplateId = process.env.WELCOME_EMAIL_TEMPLATE_ID;
      if (welcomeApiKey && welcomeTemplateId) {
        await this.mailService.sendMail({
          apiKey: welcomeApiKey,
          recipient: email,
          templateId: welcomeTemplateId,
          variables: { name },
          type: EmailType.WELCOME,
        });
      }
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...result } = user;

    // If skipLogin is true, return a temporary token for payment flow
    if (skipLogin) {
      const tempToken = this.jwtService.sign(
        { email: user.email, sub: user.id, temp: true },
        { expiresIn: '1h' }, // Short-lived token for payment
      );
      return {
        access_token: tempToken,
        tempToken,
        user: result,
        skipLogin: true,
      };
    }

    return {
      access_token: this.jwtService.sign({
        email: user.email,
        sub: user.id,
        role: result.role,
      }),
      user: result,
    };
  }

  async forgotPassword(email: string) {
    // Find user

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in DB

    await this.prisma.user.update({
      where: { email },
      data: {
        resetOtp: otp,
        resetOtpExpires: expiresAt,
      },
    });

    // Send email using system API key and template
    const apiKey = process.env.FORGOT_PASSWORD_API_KEY;
    const templateId = process.env.FORGOT_PASSWORD_TEMPLATE_ID;

    if (!apiKey || !templateId) {
      throw new BadRequestException('Forgot password configuration missing');
    }

    await this.mailService.sendMail({
      apiKey,
      recipient: email,
      templateId,
      variables: {
        name: user.name,
        OTP: otp,
      },
    });

    return { message: 'Password reset OTP sent to your email' };
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    // Find user

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Check OTP

    if (!user.resetOtp || user.resetOtp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    // Check expiration

    if (!user.resetOtpExpires || user.resetOtpExpires < new Date()) {
      throw new BadRequestException('OTP expired');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear OTP

    await this.prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        resetOtp: null,
        resetOtpExpires: null,
      },
    });

    // Log password reset (non-blocking)
    this.logsService
      .createSystemLog(user.id, 'SECURITY', 'PASSWORD_RESET', `Password reset for ${user.email}`)
      .catch(() => void 0);

    return { message: 'Password reset successfully' };
  }

  async sendVerification(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.prisma.user.update({
      where: { email },
      data: { resetOtp: otp, resetOtpExpires: expiresAt },
    });

    const apiKey = process.env.VERIFY_EMAIL_API_KEY;
    const templateId = process.env.VERIFY_EMAIL_TEMPLATE_ID;
    if (!apiKey || !templateId) {
      throw new BadRequestException('Email verification configuration missing');
    }

    await this.mailService.sendMail({
      apiKey,
      recipient: email,
      templateId,
      variables: { name: user.name, OTP: otp },
    });

    return { message: 'Verification OTP sent to your email' };
  }

  async verifyEmail(email: string, otp: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (!user.resetOtp || user.resetOtp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    if (!user.resetOtpExpires || user.resetOtpExpires < new Date()) {
      throw new BadRequestException('OTP expired');
    }

    await this.prisma.user.update({
      where: { email },
      data: { isVerified: true, resetOtp: null, resetOtpExpires: null },
    });

    // Log email verification (non-blocking)
    this.logsService
      .createSystemLog(user.id, 'SECURITY', 'EMAIL_VERIFIED', `Email verified for ${user.email}`)
      .catch(() => void 0);

    return { message: 'Email verified successfully' };
  }
}
