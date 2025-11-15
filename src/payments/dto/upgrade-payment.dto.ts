import { IsEnum, IsOptional, IsString } from 'class-validator';

enum PaymentMethod {
  CARD = 'CARD',
  MOMO = 'MOMO',
}

export class UpgradePaymentDto {
  @IsString()
  planId: string;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsOptional()
  @IsString()
  paymentMethodId?: string; // For Stripe payment method ID
}
