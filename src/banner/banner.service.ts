import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannerService {
  constructor(private prisma: PrismaService) {}

  async create(createBannerDto: CreateBannerDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return await this.prisma.banner.create({
      data: {
        title: createBannerDto.title,
        description: createBannerDto.description,
        imageUrl: createBannerDto.imageUrl,
        titleColor: createBannerDto.titleColor,
        descColor: createBannerDto.descColor,
        titleFont: createBannerDto.titleFont,
        descFont: createBannerDto.descFont,
        titleFontSize: createBannerDto.titleFontSize,
        descFontSize: createBannerDto.descFontSize,
        countdownColor: createBannerDto.countdownColor,
        startDate: new Date(createBannerDto.startDate),
        endDate: new Date(createBannerDto.endDate),
        isActive: createBannerDto.isActive ?? true,
        // Button fields
        buttonText: createBannerDto.buttonText,
        buttonLink: createBannerDto.buttonLink,
        buttonColor: createBannerDto.buttonColor,
        buttonTextColor: createBannerDto.buttonTextColor,
        buttonFont: createBannerDto.buttonFont,
        buttonFontSize: createBannerDto.buttonFontSize,
        buttonBorderRadius: createBannerDto.buttonBorderRadius,
        buttonPadding: createBannerDto.buttonPadding,
      },
    });
  }

  async findAll() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return await this.prisma.banner.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findActive() {
    const now = new Date();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return await this.prisma.banner.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return await this.prisma.banner.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateBannerDto: UpdateBannerDto) {
    const updateData: any = {};

    if (updateBannerDto.title !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.title = updateBannerDto.title;
    }
    if (updateBannerDto.description !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.description = updateBannerDto.description;
    }
    if (updateBannerDto.imageUrl !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.imageUrl = updateBannerDto.imageUrl;
    }
    if (updateBannerDto.titleColor !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.titleColor = updateBannerDto.titleColor;
    }
    if (updateBannerDto.descColor !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.descColor = updateBannerDto.descColor;
    }
    if (updateBannerDto.titleFont !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.titleFont = updateBannerDto.titleFont;
    }
    if (updateBannerDto.descFont !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.descFont = updateBannerDto.descFont;
    }
    if (updateBannerDto.titleFontSize !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.titleFontSize = updateBannerDto.titleFontSize;
    }
    if (updateBannerDto.descFontSize !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.descFontSize = updateBannerDto.descFontSize;
    }
    if (updateBannerDto.countdownColor !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.countdownColor = updateBannerDto.countdownColor;
    }
    if (updateBannerDto.startDate !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.startDate = new Date(updateBannerDto.startDate);
    }
    if (updateBannerDto.endDate !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.endDate = new Date(updateBannerDto.endDate);
    }
    if (updateBannerDto.isActive !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.isActive = updateBannerDto.isActive;
    }

    // Button fields
    if (updateBannerDto.buttonText !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonText = updateBannerDto.buttonText;
    }
    if (updateBannerDto.buttonLink !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonLink = updateBannerDto.buttonLink;
    }
    if (updateBannerDto.buttonColor !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonColor = updateBannerDto.buttonColor;
    }
    if (updateBannerDto.buttonTextColor !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonTextColor = updateBannerDto.buttonTextColor;
    }
    if (updateBannerDto.buttonFont !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonFont = updateBannerDto.buttonFont;
    }
    if (updateBannerDto.buttonFontSize !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonFontSize = updateBannerDto.buttonFontSize;
    }
    if (updateBannerDto.buttonBorderRadius !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonBorderRadius = updateBannerDto.buttonBorderRadius;
    }
    if (updateBannerDto.buttonPadding !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.buttonPadding = updateBannerDto.buttonPadding;
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return await this.prisma.banner.update({
      where: { id },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: updateData,
    });
  }

  async remove(id: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return await this.prisma.banner.delete({
      where: { id },
    });
  }
}
