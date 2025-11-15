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
import { SmtpService } from './smtp.service';
import { CreateSmtpConfigDto } from './dto/create-smtp-config.dto';
import { UpdateSmtpConfigDto } from './dto/update-smtp-config.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PlanGuard } from '../common/guards/plan.guard';
import { User } from '../common/decorators/user.decorator';
import { PlanLimit } from '../common/decorators/plan-limit.decorator';
import { PlanLimitType } from '../common/guards/plan.guard';

@Controller('smtp')
@UseGuards(JwtAuthGuard, PlanGuard)
export class SmtpController {
  constructor(private readonly smtpService: SmtpService) {}

  @Post()
  @PlanLimit(PlanLimitType.SMTP)
  create(
    @Body() createSmtpConfigDto: CreateSmtpConfigDto,
    @User('id') userId: string,
  ) {
    return this.smtpService.create(createSmtpConfigDto, userId);
  }

  @Get()
  findAll(@User('id') userId: string) {
    return this.smtpService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @User('id') userId: string) {
    return this.smtpService.findOne(id, userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSmtpConfigDto: UpdateSmtpConfigDto,
    @User('id') userId: string,
  ) {
    return this.smtpService.update(id, updateSmtpConfigDto, userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @User('id') userId: string) {
    return this.smtpService.remove(id, userId);
  }

  @Post(':id/test')
  testConnection(@Param('id') id: string, @User('id') userId: string) {
    return this.smtpService.testConnection(id, userId);
  }
}
