import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

enum PaymentMethod {
  CARD = 'CARD',
  MOMO = 'MOMO',
}

export class CreatePaymentDto {
  @IsNumber()
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsOptional()
  @IsString()
  transactionId?: string;

  @IsOptional()
  @IsString()
  planId?: string;
}
