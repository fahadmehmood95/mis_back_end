import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class RequestResetPasswordDto {
  @ApiProperty({
    example: 'user@mis.com',
    description: 'Email address of the user requesting a password reset',
  })
  @IsEmail()
  email: string;
}
