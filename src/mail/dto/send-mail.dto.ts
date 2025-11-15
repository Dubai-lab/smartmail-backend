import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsObject,
  IsEnum,
} from 'class-validator';

export enum EmailType {
  OTP = 'OTP',
  PASSWORD_RESET = 'PASSWORD_RESET',
  WELCOME = 'WELCOME',
  NOTIFICATION = 'NOTIFICATION',
  OTHER = 'OTHER',
}

export class SendMailDto {
  @IsString()
  @IsNotEmpty()
  apiKey: string;

  @IsString()
  @IsNotEmpty()
  recipient: string;

  @IsString()
  @IsOptional()
  templateId?: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  html?: string;

  @IsObject()
  @IsOptional()
  variables?: Record<string, any>;

  @IsEnum(EmailType)
  @IsOptional()
  type?: EmailType;
}
