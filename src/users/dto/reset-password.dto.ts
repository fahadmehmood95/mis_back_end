import { IsString, MinLength, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({
    example: '7f3c9d2e-4a6b-41f8-9c1a-2e6d8b4a9f10',
    description: 'Password reset token sent to the user via email',
  })
  @IsString()
  token: string;

  @ApiProperty({
    example: 'NewStrongPass123!',
    description: 'New password (minimum 8 characters)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;
}
