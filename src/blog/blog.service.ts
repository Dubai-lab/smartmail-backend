import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  async getAllPublishedPosts(
    search?: string,
    categorySlug?: string,
    tagSlug?: string,
  ): Promise<any[]> {
    const where: any = { status: 'PUBLISHED' };
    if (search) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (categorySlug && categorySlug.trim()) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      where.category = { slug: categorySlug };
    }
    if (tagSlug && tagSlug.trim()) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      where.tags = { some: { tag: { slug: tagSlug } } };
    }
    return await this.prisma.post.findMany({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      where,
      include: {
        author: { select: { name: true, email: true } },
        category: true,
        tags: { include: { tag: true } },
        comments: { include: { author: { select: { name: true } } } },
      },
      orderBy: { publishedAt: 'desc' },
    });
  }

  async getPostBySlug(slug: string) {
    return await this.prisma.post.findUnique({
      where: { slug },
      include: {
        author: { select: { name: true, email: true } },
        category: true,
        tags: { include: { tag: true } },
        comments: { include: { author: { select: { name: true } } } },
      },
    });
  }

  async getPostsByCategory(slug: string) {
    return await this.prisma.post.findMany({
      where: {
        status: 'PUBLISHED',
        category: { slug },
      },
      include: {
        author: { select: { name: true } },
        category: true,
        tags: { include: { tag: true } },
      },
      orderBy: { publishedAt: 'desc' },
    });
  }

  async getPostsByTag(slug: string) {
    return await this.prisma.post.findMany({
      where: {
        status: 'PUBLISHED',
        tags: { some: { tag: { slug } } },
      },
      include: {
        author: { select: { name: true } },
        category: true,
        tags: { include: { tag: true } },
      },
      orderBy: { publishedAt: 'desc' },
    });
  }

  async getAllCategories() {
    return await this.prisma.category.findMany({
      include: { _count: { select: { posts: true } } },
    });
  }

  async getAllTags() {
    return await this.prisma.tag.findMany({
      include: { _count: { select: { posts: true } } },
    });
  }
}
