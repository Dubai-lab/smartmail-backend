import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';

@Injectable()
export class PlansService {
  constructor(private prisma: PrismaService) {}

  async create(createPlanDto: CreatePlanDto) {
    const data: any = { ...createPlanDto };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (data.discountStart) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      data.discountStart = new Date(data.discountStart);
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (data.discountEnd) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      data.discountEnd = new Date(data.discountEnd);
    }
    return this.prisma.plan.create({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: {
        ...data,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        type: createPlanDto.type as any,
      },
    });
  }

  async findAll() {
    return this.prisma.plan.findMany({
      orderBy: {
        price: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const plan = await this.prisma.plan.findUnique({
      where: { id },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return plan;
  }

  async update(id: string, updatePlanDto: UpdatePlanDto) {
    const plan = await this.prisma.plan.findUnique({
      where: { id },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    // Convert date strings to Date objects if they exist
    const data: any = { ...updatePlanDto };
    if (data.discountStart) {
      data.discountStart = new Date(data.discountStart);
    }
    if (data.discountEnd) {
      data.discountEnd = new Date(data.discountEnd);
    }

    return this.prisma.plan.update({
      where: { id },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: {
        ...data,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        type: updatePlanDto.type as any,
      },
    });
  }

  async remove(id: string) {
    const plan = await this.prisma.plan.findUnique({
      where: { id },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return this.prisma.plan.delete({
      where: { id },
    });
  }
}
