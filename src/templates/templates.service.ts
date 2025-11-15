import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Injectable()
export class TemplatesService {
  constructor(private prisma: PrismaService) {}

  create(createTemplateDto: CreateTemplateDto, userId: string) {
    return this.prisma.template.create({
      data: {
        ...createTemplateDto,
        userId,
      },
    });
  }

  async findAll(userId: string, name?: string) {
    return this.prisma.template.findMany({
      where: {
        userId: {
          equals: userId,
        },
        ...(name && {
          name: {
            equals: name,
            mode: 'insensitive',
          },
        }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string) {
    const template = await this.prisma.template.findUnique({
      where: { id },
      include: {
        versions: true,
      },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return template;
  }

  async update(
    id: string,
    updateTemplateDto: UpdateTemplateDto,
    userId: string,
  ) {
    const template = await this.prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.template.update({
      where: { id },
      data: updateTemplateDto,
    });
  }

  async remove(id: string, userId: string) {
    const template = await this.prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.template.delete({
      where: { id },
    });
  }

  async duplicate(id: string, userId: string) {
    const template = await this.prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      id: _,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      createdAt: __,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      updatedAt: ___,
      designJson,
      ...templateData
    } = template;

    return this.prisma.template.create({
      data: {
        ...templateData,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        designJson: JSON.parse(JSON.stringify(designJson)),

        name: `${template.name} (Copy)`,
        userId,
      },
    });
  }

  async createVersion(
    templateId: string,
    designJson: any,
    html: string,
    userId: string,
  ) {
    const template = await this.prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.templateVersion.create({
      data: {
        templateId,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        designJson,
        html,
      },
    });
  }

  async getVersions(templateId: string, userId: string) {
    const template = await this.prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.templateVersion.findMany({
      where: { templateId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
