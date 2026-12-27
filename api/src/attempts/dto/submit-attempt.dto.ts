import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SubmittedAnswerDto {
  @ApiProperty() @IsString() @IsNotEmpty() questionId: string;
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) selectedChoices: string[];
  @ApiProperty({ required: false }) @IsOptional() @IsString() text?: string;
}
export class SubmitAttemptDto {
  @ApiProperty({ type: [SubmittedAnswerDto] }) @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => SubmittedAnswerDto) answers: SubmittedAnswerDto[];
}
