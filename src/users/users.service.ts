import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        plan: true,
        smtpConfigs: true,
        templates: true,
        apiKeys: true,
        payments: true,
        logs: true,
        contacts: true,
        emailLogs: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async updateProfile(id: string, updateProfileDto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id },
      data: updateProfileDto,
    });
  }

  async changePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    return this.prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
    });
  }

  async getUserStats(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        plan: true,
        smtpConfigs: true,
        templates: true,
        apiKeys: true,
        emailLogs: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const emailSentThisMonth = await this.prisma.emailLog.count({
      where: {
        userId: id,
        sentAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });

    return {
      user: {
        id: user.id,

        name: user.name,

        email: user.email,

        role: user.role,

        plan: user.plan,

        isVerified: user.isVerified,

        createdAt: user.createdAt,
      },
      stats: {
        smtpConfigs: user.smtpConfigs.length,

        templates: user.templates.length,

        apiKeys: user.apiKeys.length,

        emailsSentThisMonth: emailSentThisMonth,
        planLimits: {
          emailLimit: user.plan?.emailLimit || 0,

          templatesLimit: user.plan?.templatesLimit || 0,

          smtpLimit: user.plan?.smtpLimit || 0,
        },
      },
    };
  }

  async getAllUsers() {
    return this.prisma.user.findMany({
      include: {
        plan: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async deleteUser(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  async updateUser(
    id: string,
    data: { name?: string; email?: string; role?: 'USER' | 'ADMIN' },
  ) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: { plan: true },
    });
  }

  async suspendUser(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { role: 'USER' }, // For now, we'll use role change as suspension
      include: { plan: true },
    });
  }

  async activateUser(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { role: 'USER' }, // Reactivate by setting back to USER
      include: { plan: true },
    });
  }

  async changeUserPlan(id: string, planId: string) {
    return this.prisma.user.update({
      where: { id },
      data: { planId },
      include: { plan: true },
    });
  }
}
