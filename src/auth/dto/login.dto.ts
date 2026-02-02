import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/entities/user.entity';

export class LoginDto {
  @ApiProperty({ example: 'admin@mis.com', description: 'User email address' })
  @IsEmail()
  @MaxLength(255)
  email: string;

  @ApiProperty({ example: 'Admin@123', description: 'User password' })
  @IsString()
  @MinLength(6)
  @MaxLength(255)
  password: string;
}

export class LoginResponseDto {
  @ApiProperty({ type: () => User })
  user: User;
}
