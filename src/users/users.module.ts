import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { PlanGuard } from '../common/guards/plan.guard';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController],
  providers: [UsersService, PlanGuard],
  exports: [UsersService, PlanGuard],
})
export class UsersModule {}
