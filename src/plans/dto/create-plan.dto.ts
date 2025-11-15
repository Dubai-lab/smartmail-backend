import {
  IsString,
  IsEnum,
  IsInt,
  IsNumber,
  Min,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export enum PlanType {
  FREE = 'FREE',
  PROFESSIONAL = 'PROFESSIONAL',
  BUSINESS = 'BUSINESS',
}

export class CreatePlanDto {
  @IsString()
  name: string;

  @IsEnum(PlanType)
  type: PlanType;

  @IsInt()
  @Min(0)
  emailLimit: number;

  @IsInt()
  @Min(0)
  templatesLimit: number;

  @IsInt()
  @Min(0)
  smtpLimit: number;

  @IsNumber()
  @Min(0)
  price: number;

  // 🆕 Discount Fields
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPercent?: number;

  @IsOptional()
  discountStart?: string;

  @IsOptional()
  discountEnd?: string;

  @IsOptional()
  @IsBoolean()
  isDiscountActive?: boolean;
}
