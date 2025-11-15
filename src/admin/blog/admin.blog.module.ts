import { Module } from '@nestjs/common';
import { AdminBlogService } from './admin.blog.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { AdminBlogController } from './admin.blog.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [PrismaModule, PassportModule, JwtModule.register({})],
  controllers: [AdminBlogController],
  providers: [AdminBlogService],
})
export class AdminBlogModule {}
