import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PlanGuard } from '../common/guards/plan.guard';
import { User } from '../common/decorators/user.decorator';
import { PlanLimit } from '../common/decorators/plan-limit.decorator';
import { PlanLimitType } from '../common/guards/plan.guard';

@Controller('templates')
@UseGuards(JwtAuthGuard, PlanGuard)
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post()
  @PlanLimit(PlanLimitType.TEMPLATE)
  create(
    @Body() createTemplateDto: CreateTemplateDto,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    @User('id') userId: string,
  ) {
    return this.templatesService.create(createTemplateDto, userId);
  }

  @Get()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  findAll(@User('id') userId: string, @Query('name') name?: string) {
    return this.templatesService.findAll(userId, name);
  }

  @Get(':id')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  findOne(@Param('id') id: string, @User('id') userId: string) {
    return this.templatesService.findOne(id, userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    @User('id') userId: string,
  ) {
    return this.templatesService.update(id, updateTemplateDto, userId);
  }

  @Delete(':id')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  remove(@Param('id') id: string, @User('id') userId: string) {
    return this.templatesService.remove(id, userId);
  }

  @Post(':id/duplicate')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  duplicate(@Param('id') id: string, @User('id') userId: string) {
    return this.templatesService.duplicate(id, userId);
  }

  @Post(':id/versions')
  createVersion(
    @Param('id') templateId: string,
    @Body() body: { designJson: any; html: string },
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    @User('id') userId: string,
  ) {
    return this.templatesService.createVersion(
      templateId,
      body.designJson,
      body.html,
      userId,
    );
  }

  @Get(':id/versions')
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  getVersions(@Param('id') templateId: string, @User('id') userId: string) {
    return this.templatesService.getVersions(templateId, userId);
  }
}
