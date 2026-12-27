import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Role } from '../../users/role.enum';

export class RegisterDto {
    @ApiProperty({ example: "Amal" })
    @IsString() @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'amal@gmail.com' })
    @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
    @IsEmail()
    email: string;

    @ApiProperty({ minLength: 8 })
    @IsString() @MinLength(8)
    password: string;

    @ApiProperty({ enum: Role })
    @IsEnum(Role)
    role: Role;
}

