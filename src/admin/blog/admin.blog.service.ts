import { Injectable } from '@nestjs/common';
import { CreatePostDto, UpdatePostDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AdminBlogService {
  constructor(private prisma: PrismaService) {}

  async getAllPosts() {
    return await this.prisma.post.findMany({
      include: {
        author: { select: { name: true, email: true } },
        category: true,
        tags: { include: { tag: true } },
        _count: { select: { comments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createPost(userId: string, dto: CreatePostDto) {
    const slug = this.generateSlug(dto.title);

    // Validate category exists if provided
    let categoryId: string | null = null;
    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });
      if (category) {
        categoryId = dto.categoryId;
      }
      // If category doesn't exist, categoryId remains null
    }

    const post = await this.prisma.post.create({
      data: {
        title: dto.title,
        slug,
        content: dto.content,
        excerpt: dto.excerpt,
        coverImage: dto.coverImage,
        videoUrl: dto.videoUrl,
        videoEmbed: dto.videoEmbed,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        status: (dto.status as any) || 'DRAFT',
        authorId: userId,
        categoryId,
        publishedAt: dto.status === 'PUBLISHED' ? new Date() : null,
      },
    });

    if (dto.tagIds && dto.tagIds.length > 0) {
      // Validate tags exist before creating relationships
      const validTagIds: string[] = [];
      for (const tagId of dto.tagIds) {
        const tag = await this.prisma.tag.findUnique({
          where: { id: tagId },
        });
        if (tag) {
          validTagIds.push(tagId);
        }
      }

      if (validTagIds.length > 0) {
        await this.prisma.postTag.createMany({
          data: validTagIds.map((tagId) => ({ postId: post.id, tagId })),
        });
      }
    }
    return await this.prisma.post.findUnique({
      where: { id: post.id },
      include: {
        author: { select: { name: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }

  async updatePost(id: string, dto: UpdatePostDto) {
    const updateData: any = {
      title: dto.title,
      content: dto.content,
      excerpt: dto.excerpt,
      coverImage: dto.coverImage,
      videoUrl: dto.videoUrl,
      videoEmbed: dto.videoEmbed,
      status: dto.status,
    };

    // Validate category if provided; allow clearing with empty string
    if (dto.categoryId !== undefined) {
      if (dto.categoryId === '') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        updateData.categoryId = null;
      } else {
        const category = await this.prisma.category.findUnique({
          where: { id: dto.categoryId },
        });
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unnecessary-type-assertion
        updateData.categoryId = category ? (dto.categoryId as string) : null;
      }
    }

    if (dto.title) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.slug = this.generateSlug(dto.title);
    }

    if (dto.status === 'PUBLISHED' && !dto.publishedAt) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      updateData.publishedAt = new Date();
    }

    // Persist the main post updates
    await this.prisma.post.update({
      where: { id },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: updateData,
    });

    // Update tags if provided (validate tag ids)
    if (dto.tagIds !== undefined) {
      await this.prisma.postTag.deleteMany({ where: { postId: id } });
      if (dto.tagIds.length > 0) {
        const validTagIds: string[] = [];
        for (const tagId of dto.tagIds) {
          const tag = await this.prisma.tag.findUnique({
            where: { id: tagId },
          });
          if (tag) validTagIds.push(tagId);
        }
        if (validTagIds.length > 0) {
          await this.prisma.postTag.createMany({
            data: validTagIds.map((tagId: string) => ({ postId: id, tagId })),
          });
        }
      }
    }

    // Return the updated post with relations
    return await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { name: true } },
        category: true,
        tags: { include: { tag: true } },
      },
    });
  }

  async deletePost(id: string) {
    return await this.prisma.post.delete({ where: { id } });
  }

  async publishPost(id: string) {
    return await this.prisma.post.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
  }

  async createCategory(name: string, description?: string) {
    const slug = this.generateSlug(name);
    return await this.prisma.category.create({
      data: { name, slug, description },
    });
  }

  async createTag(name: string) {
    const slug = this.generateSlug(name);
    return await this.prisma.tag.create({
      data: { name, slug },
    });
  }

  async getAllCategories() {
    return await this.prisma.category.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async getAllTags() {
    return await this.prisma.tag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async updateCategory(id: string, name: string, description?: string) {
    const slug = this.generateSlug(name);
    return await this.prisma.category.update({
      where: { id },
      data: { name, slug, description },
    });
  }

  async updateTag(id: string, name: string) {
    const slug = this.generateSlug(name);
    return await this.prisma.tag.update({
      where: { id },
      data: { name, slug },
    });
  }

  async deleteCategory(id: string) {
    // Check if category has posts
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { posts: true } } },
    });

    if (!category) {
      throw new Error('Category not found');
    }

    if (category._count.posts > 0) {
      throw new Error('Cannot delete category with existing posts');
    }

    return await this.prisma.category.delete({ where: { id } });
  }

  async deleteTag(id: string) {
    // Check if tag has posts
    const tag = await this.prisma.tag.findUnique({
      where: { id },
      include: { _count: { select: { posts: true } } },
    });

    if (!tag) {
      throw new Error('Tag not found');
    }

    if (tag._count.posts > 0) {
      throw new Error('Cannot delete tag with existing posts');
    }

    return await this.prisma.tag.delete({ where: { id } });
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
