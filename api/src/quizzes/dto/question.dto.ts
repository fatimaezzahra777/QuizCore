import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min, ValidateIf } from 'class-validator';

export enum QuestionType { QCM = 'QCM', EXPLAIN = 'EXPLAIN' }
export class QuestionDto {
  @ApiProperty({ enum: QuestionType }) @IsEnum(QuestionType) type: QuestionType;
  @ApiProperty() @IsString() @IsNotEmpty() statement: string;
  @ApiProperty() @IsInt() @Min(1) points: number;
  @ApiPropertyOptional({ type: [String] }) @ValidateIf((o) => o.type === QuestionType.QCM) @IsArray() @ArrayMinSize(2) @IsString({ each: true }) choices?: string[];
  @ApiPropertyOptional({ type: [String] }) @ValidateIf((o) => o.type === QuestionType.QCM) @IsArray() @ArrayMinSize(1) @IsString({ each: true }) correctChoices?: string[];
  @ApiPropertyOptional() @IsOptional() @IsBoolean() multiple?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() correctionInstructions?: string;
}
