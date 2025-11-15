import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AdminBlogService } from './admin.blog.service';
import {
  CreatePostDto,
  UpdatePostDto,
  CreateCategoryDto,
  CreateTagDto,
} from './dto';
import { User } from '../../common/decorators/user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('api/admin/posts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminBlogController {
  constructor(private readonly adminBlogService: AdminBlogService) {}

  @Get()
  async getAllPosts() {
    return await this.adminBlogService.getAllPosts();
  }

  @Post()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  async createPost(@User('id') userId: string, @Body() dto: CreatePostDto) {
    return await this.adminBlogService.createPost(userId, dto);
  }

  @Put(':id')
  async updatePost(@Param('id') id: string, @Body() dto: UpdatePostDto) {
    return await this.adminBlogService.updatePost(id, dto);
  }

  @Delete(':id')
  async deletePost(@Param('id') id: string) {
    return await this.adminBlogService.deletePost(id);
  }

  @Patch(':id/publish')
  async publishPost(@Param('id') id: string) {
    return await this.adminBlogService.publishPost(id);
  }

  @Post('categories')
  async createCategory(@Body() dto: CreateCategoryDto) {
    return await this.adminBlogService.createCategory(
      dto.name,
      dto.description,
    );
  }

  @Post('tags')
  async createTag(@Body() dto: CreateTagDto) {
    return await this.adminBlogService.createTag(dto.name);
  }

  @Get('categories')
  async getAllCategories() {
    return await this.adminBlogService.getAllCategories();
  }

  @Get('tags')
  async getAllTags() {
    return await this.adminBlogService.getAllTags();
  }

  @Put('categories/:id')
  async updateCategory(
    @Param('id') id: string,
    @Body('name') name: string,
    @Body('description') description?: string,
  ) {
    return await this.adminBlogService.updateCategory(id, name, description);
  }

  @Put('tags/:id')
  async updateTag(@Param('id') id: string, @Body('name') name: string) {
    return await this.adminBlogService.updateTag(id, name);
  }

  @Delete('categories/:id')
  async deleteCategory(@Param('id') id: string) {
    return await this.adminBlogService.deleteCategory(id);
  }

  @Delete('tags/:id')
  async deleteTag(@Param('id') id: string) {
    return await this.adminBlogService.deleteTag(id);
  }
}
