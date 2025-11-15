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
import type { Request } from 'express';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { UpgradePaymentDto } from './dto/upgrade-payment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  create(@Body() createPaymentDto: CreatePaymentDto, @User() user: any) {
    return this.paymentsService.create(createPaymentDto, user.id);
  }

  @Get()
  findAll(@User() user: any) {
    return this.paymentsService.findAll(user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @User() user: any) {
    return this.paymentsService.findOne(id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
    @User() user: any,
  ) {
    return this.paymentsService.update(id, updatePaymentDto, user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @User() user: any) {
    return this.paymentsService.remove(id, user.id);
  }

  @Post(':id/process')
  processPayment(@Param('id') id: string, @User() user: any) {
    return this.paymentsService.processPayment(id, user.id);
  }

  // Admin endpoint to list all payments
  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  findAllAdmin() {
    return this.paymentsService.findAllAdmin();
  }

  // Upgrade plan endpoint
  @Post('upgrade')
  @UseGuards(JwtAuthGuard)
  upgradePlan(@Body() upgradePaymentDto: UpgradePaymentDto, @User() user: any) {
    return this.paymentsService.upgradePlan(upgradePaymentDto, user.id);
  }

  // Create checkout session
  @Post('create-checkout-session')
  createCheckoutSession(
    @Body() body: { planId: string },
    @User() user: any,
    @Query('success_url') successUrl?: string,
    @Query('cancel_url') cancelUrl?: string,
  ) {
    // Allow both authenticated and temp token users
    // Extract userId from user object (works for both regular and temp tokens)
    console.log(
      'createCheckoutSession: user object:',
      user ? 'exists' : 'missing',
    );
    console.log(
      'createCheckoutSession: user.id:',
      user?.id ? 'exists' : 'missing',
    );
    const userId = user?.id;
    if (!userId) {
      console.error('createCheckoutSession: User not authenticated');
      throw new Error('User not authenticated');
    }
    console.log('createCheckoutSession: Creating session for userId:', userId);
    return this.paymentsService.createCheckoutSession(
      body.planId,
      userId,
      successUrl,
      cancelUrl,
    );
  }

  // Webhook endpoint for Stripe (no auth required)
  // Reads raw body and verifies Stripe signature
  @Post('webhook')
  handleWebhook(
    @Body() body: any,
    @Param() _params: any,
    @Query() _q: any,
    req?: Request,
  ) {
    // The service will read raw body and header from req
    return this.paymentsService.verifyAndHandleRawWebhook(req as any);
  }

  // Verify checkout session (fallback for when webhooks fail)
  @Post('verify-checkout-session')
  verifyCheckoutSession(
    @Body() body: { sessionId: string },
    @User() user: any,
  ) {
    // Allow both authenticated and temp token users
    // Extract userId from user object (works for both regular and temp tokens)
    const userId = user?.id;
    if (!userId) {
      throw new Error('User not authenticated');
    }
    return this.paymentsService.verifyCheckoutSession(body.sessionId, userId);
  }
}
