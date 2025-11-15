import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApikeysService } from './apikeys.service';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { UpdateApiKeyDto } from './dto/update-api-key.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@Controller('apikeys')
@UseGuards(JwtAuthGuard)
export class ApikeysController {
  constructor(private readonly apikeysService: ApikeysService) {}

  @Post()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  create(@Body() createApiKeyDto: CreateApiKeyDto, @User('id') userId: string) {
    return this.apikeysService.create(createApiKeyDto, userId);
  }

  @Get()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  findAll(@User('id') userId: string) {
    return this.apikeysService.findAll(userId);
  }

  @Get(':id')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  findOne(@Param('id') id: string, @User('id') userId: string) {
    return this.apikeysService.findOne(id, userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateApiKeyDto: UpdateApiKeyDto,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    @User('id') userId: string,
  ) {
    return this.apikeysService.update(id, updateApiKeyDto, userId);
  }

  @Delete(':id')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  remove(@Param('id') id: string, @User('id') userId: string) {
    return this.apikeysService.remove(id, userId);
  }
}
