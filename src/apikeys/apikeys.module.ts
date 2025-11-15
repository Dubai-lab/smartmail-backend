import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ApikeysService } from './apikeys.service';
import { ApikeysController } from './apikeys.controller';

@Module({
  imports: [PrismaModule],
  controllers: [ApikeysController],
  providers: [ApikeysService],
  exports: [ApikeysService],
})
export class ApikeysModule {}
