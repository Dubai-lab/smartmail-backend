import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateSettingDto {
  @IsOptional()
  @IsString()
  systemEmail?: string;

  @IsOptional()
  @IsString()
  defaultSMTPHost?: string;

  @IsOptional()
  defaultSMTPPort?: number;

  @IsOptional()
  @IsBoolean()
  maintenanceMode?: boolean;

  @IsOptional()
  @IsString()
  maintenanceMsg?: string;

  @IsOptional()
  @IsBoolean()
  enforce2FA?: boolean;
}
