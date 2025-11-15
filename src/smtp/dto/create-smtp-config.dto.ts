import {
  IsString,
  IsInt,
  IsEmail,
  MinLength,
  MaxLength,
  Min,
  Max,
} from 'class-validator';

export class CreateSmtpConfigDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  host: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  port: number;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(1)
  @MaxLength(255)
  appPassword: string;
}
