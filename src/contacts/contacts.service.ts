import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { ContactStatus } from '@prisma/client';

@Injectable()
export class ContactsService {
  constructor(private prisma: PrismaService) {}

  async create(createContactDto: CreateContactDto, userId?: string) {
    return this.prisma.contact.create({
      data: {
        ...createContactDto,
        userId,
      },
    });
  }

  async findAll(userId?: string) {
    return this.prisma.contact.findMany({
      where: userId ? { userId } : {},
      include: {
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const contact = await this.prisma.contact.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    return contact;
  }

  async update(id: string, updateContactDto: UpdateContactDto) {
    const contact = await this.findOne(id);

    return this.prisma.contact.update({
      where: { id },
      data: updateContactDto,
    });
  }

  async remove(id: string) {
    const contact = await this.findOne(id);

    return this.prisma.contact.delete({
      where: { id },
    });
  }

  async replyToContact(id: string, reply: string, repliedBy: string) {
    const contact = await this.findOne(id);

    return this.prisma.contact.update({
      where: { id },
      data: {
        reply,
        repliedBy,
        status: 'REPLIED',
        updatedAt: new Date(),
      },
    });
  }

  async markAsResolved(id: string) {
    const contact = await this.findOne(id);

    return this.prisma.contact.update({
      where: { id },
      data: {
        status: 'RESOLVED',
        updatedAt: new Date(),
      },
    });
  }

  async getContactsByStatus(status: ContactStatus) {
    return this.prisma.contact.findMany({
      where: { status },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
