import { IsString } from 'class-validator';

export class ERPFeedbackParamsDto {
  @IsString()
  contact: string;

  @IsString()
  description: string;
}
