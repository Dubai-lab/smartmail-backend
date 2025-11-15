import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { BannerService } from './banner.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('api/admin/banners')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  @Post()
  async create(@Body() createBannerDto: CreateBannerDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.bannerService.create(createBannerDto);
  }

  @Get()
  async findAll() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.bannerService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.bannerService.findOne(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateBannerDto: UpdateBannerDto,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.bannerService.update(id, updateBannerDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.bannerService.remove(id);
  }
}

// Public controller for active banners
@Controller('api/banners')
export class PublicBannerController {
  constructor(private readonly bannerService: BannerService) {}

  @Get('active')
  async findActive() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.bannerService.findActive();
  }
}
