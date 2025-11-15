import { IsString, IsOptional, IsObject, IsArray } from 'class-validator';

export class CreateTemplateDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsString()
  subject: string;

  @IsObject()
  designJson: any;

  @IsString()
  html: string;

  @IsArray()
  @IsString({ each: true })
  variables: string[];
}
