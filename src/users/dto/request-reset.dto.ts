import { IsEmail, IsOptional, IsString } from 'class-validator';

export class RequestResetPasswordDto {
  @IsEmail()
  email: string;
}
