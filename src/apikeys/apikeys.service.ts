import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { UpdateApiKeyDto } from './dto/update-api-key.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class ApikeysService {
  constructor(private prisma: PrismaService) {}

  private generateApiKey(): string {
    return 'sm_' + randomBytes(32).toString('hex');
  }

  async create(createApiKeyDto: CreateApiKeyDto, userId: string) {
    // Verify SMTP config exists and belongs to user

    const smtpConfig = await this.prisma.sMTPConfig.findUnique({
      where: { id: createApiKeyDto.smtpId },
    });

    if (!smtpConfig) {
      throw new NotFoundException('SMTP config not found');
    }

    if (smtpConfig.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const apiKey = this.generateApiKey();

    return this.prisma.aPIKey.create({
      data: {
        name: createApiKeyDto.name,
        key: apiKey,
        smtpId: createApiKeyDto.smtpId,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.aPIKey.findMany({
      where: {
        userId: {
          equals: userId,
        },
      },
      include: {
        smtp: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const apiKey = await this.prisma.aPIKey.findUnique({
      where: { id },
      include: {
        smtp: true,
      },
    });

    if (!apiKey) {
      throw new NotFoundException('API key not found');
    }

    if (apiKey.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return apiKey;
  }

  async update(id: string, updateApiKeyDto: UpdateApiKeyDto, userId: string) {
    const apiKey = await this.prisma.aPIKey.findUnique({
      where: { id },
    });

    if (!apiKey) {
      throw new NotFoundException('API key not found');
    }

    if (apiKey.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.aPIKey.update({
      where: { id },
      data: updateApiKeyDto,
    });
  }

  async remove(id: string, userId: string) {
    const apiKey = await this.prisma.aPIKey.findUnique({
      where: { id },
    });

    if (!apiKey) {
      throw new NotFoundException('API key not found');
    }

    if (apiKey.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.aPIKey.delete({
      where: { id },
    });
  }

  async validateApiKey(key: string) {
    const apiKey = await this.prisma.aPIKey.findUnique({
      where: { key },
      include: {
        smtp: true,
        user: true,
      },
    });

    if (!apiKey || !apiKey.isActive) {
      return null;
    }

    return apiKey;
  }
}
