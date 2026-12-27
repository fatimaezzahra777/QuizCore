import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
export class GradeAnswerDto {
  @ApiProperty() @IsInt() @Min(0) points: number;
  @ApiPropertyOptional() @IsOptional() @IsString() comment?: string;
}
