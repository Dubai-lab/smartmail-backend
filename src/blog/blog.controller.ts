/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Controller, Get, Param, Query } from '@nestjs/common';
import { BlogService } from './blog.service';

@Controller('api/blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get('posts')
  async getAllPosts(
    @Query('search') search?: string,
    @Query('category') categorySlug?: string,
    @Query('tag') tagSlug?: string,
  ) {
    return await this.blogService.getAllPublishedPosts(
      search,
      categorySlug,
      tagSlug,
    );
  }

  @Get('posts/:slug')
  async getPost(@Param('slug') slug: string) {
    return await this.blogService.getPostBySlug(slug);
  }

  @Get('categories')
  async getCategories() {
    return await this.blogService.getAllCategories();
  }

  @Get('category/:slug')
  async getPostsByCategory(@Param('slug') slug: string) {
    return await this.blogService.getPostsByCategory(slug);
  }

  @Get('tag/:slug')
  async getPostsByTag(@Param('slug') slug: string) {
    return await this.blogService.getPostsByTag(slug);
  }

  @Get('tags')
  async getTags() {
    return await this.blogService.getAllTags();
  }
}
