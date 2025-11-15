import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSmtpConfigDto } from './dto/create-smtp-config.dto';
import { UpdateSmtpConfigDto } from './dto/update-smtp-config.dto';
import * as nodemailer from 'nodemailer';

@Injectable()
export class SmtpService {
  constructor(private prisma: PrismaService) {}

  create(createSmtpConfigDto: CreateSmtpConfigDto, userId: string) {
    return this.prisma.sMTPConfig.create({
      data: {
        ...createSmtpConfigDto,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.sMTPConfig.findMany({
      where: {
        userId: {
          equals: userId,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const smtpConfig = await this.prisma.sMTPConfig.findUnique({
      where: { id },
    });

    if (!smtpConfig) {
      throw new NotFoundException('SMTP config not found');
    }

    if (smtpConfig.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return smtpConfig;
  }

  async update(
    id: string,
    updateSmtpConfigDto: UpdateSmtpConfigDto,
    userId: string,
  ) {
    const smtpConfig = await this.prisma.sMTPConfig.findUnique({
      where: { id },
    });

    if (!smtpConfig) {
      throw new NotFoundException('SMTP config not found');
    }

    if (smtpConfig.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.sMTPConfig.update({
      where: { id },
      data: updateSmtpConfigDto,
    });
  }

  async remove(id: string, userId: string) {
    const smtpConfig = await this.prisma.sMTPConfig.findUnique({
      where: { id },
      include: {
        apiKeys: true,
      },
    });

    if (!smtpConfig) {
      throw new NotFoundException('SMTP config not found');
    }

    if (smtpConfig.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Check if there are active API keys using this SMTP config

    if (smtpConfig.apiKeys.length > 0) {
      throw new BadRequestException(
        'Cannot delete SMTP config that is being used by API keys. Please delete the API keys first.',
      );
    }

    return this.prisma.sMTPConfig.delete({
      where: { id },
    });
  }

  async testConnection(id: string, userId: string) {
    const smtpConfig = await this.prisma.sMTPConfig.findUnique({
      where: { id },
    });

    if (!smtpConfig) {
      throw new NotFoundException('SMTP config not found');
    }

    if (smtpConfig.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtpConfig.host,
        port: smtpConfig.port,
        secure: smtpConfig.port === 465,
        auth: {
          user: smtpConfig.email,
          pass: smtpConfig.appPassword,
        },
      });

      await transporter.verify();

      return { success: true, message: 'SMTP connection successful' };
    } catch (error) {
      throw new BadRequestException(
        `SMTP connection failed: ${(error as Error).message}`,
      );
    }
  }
}
