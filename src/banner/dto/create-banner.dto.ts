import {
  IsString,
  IsOptional,
  IsDateString,
  IsBoolean,
  IsHexColor,
  IsIn,
} from 'class-validator';

export class CreateBannerDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsHexColor()
  titleColor?: string;

  @IsOptional()
  @IsHexColor()
  descColor?: string;

  @IsOptional()
  @IsIn(['Inter', 'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana', 'Courier New'])
  titleFont?: string;

  @IsOptional()
  @IsIn(['Inter', 'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana', 'Courier New'])
  descFont?: string;

  @IsOptional()
  @IsIn(['1rem', '1.2rem', '1.5rem', '2rem', '2.5rem', '3rem', '3.5rem'])
  titleFontSize?: string;

  @IsOptional()
  @IsIn(['0.8rem', '1rem', '1.2rem', '1.5rem', '1.8rem', '2rem'])
  descFontSize?: string;

  @IsOptional()
  @IsHexColor()
  countdownColor?: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  // Button fields
  @IsOptional()
  @IsString()
  buttonText?: string;

  @IsOptional()
  @IsString()
  buttonLink?: string;

  @IsOptional()
  @IsHexColor()
  buttonColor?: string;

  @IsOptional()
  @IsHexColor()
  buttonTextColor?: string;

  @IsOptional()
  @IsIn(['Inter', 'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana', 'Courier New'])
  buttonFont?: string;

  @IsOptional()
  @IsIn(['0.8rem', '1rem', '1.2rem', '1.5rem', '1.8rem', '2rem'])
  buttonFontSize?: string;

  @IsOptional()
  @IsIn(['0rem', '0.25rem', '0.5rem', '0.75rem', '1rem', '1.25rem', '1.5rem'])
  buttonBorderRadius?: string;

  @IsOptional()
  @IsIn(['0.5rem 1rem', '0.75rem 1.5rem', '1rem 2rem', '0.5rem', '1rem', '1.5rem'])
  buttonPadding?: string;
}
