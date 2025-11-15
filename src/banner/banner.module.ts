import { Module } from '@nestjs/common';
import { BannerController, PublicBannerController } from './banner.controller';
import { BannerService } from './banner.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BannerController, PublicBannerController],
  providers: [BannerService],
})
export class BannerModule {}
