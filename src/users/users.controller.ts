import {
  Controller,
  Put,
  Body,
  Param,
  ValidationPipe,
  UsePipes,
  UseGuards,
  Request,
  Req,
  Patch,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiTags, ApiOperation, ApiOkResponse } from '@nestjs/swagger';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateUserProfileDto } from './dto/types';
import { JwtUserAuthGuard } from 'src/auth/jwt-user-auth.guard';
import { RequestResetPasswordDto } from './dto/request-reset.dto';
import { User } from './entities/user.entity';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('update-profile')
  @UseGuards(JwtUserAuthGuard)
  @ApiOperation({
    summary: 'Update user profile details',
    description:
      'Allows the authenticated user to update their profile details (first name, last name, password). Returns the updated user.',
  })
  @ApiOkResponse({
    description: 'User profile updated successfully',
    type: User,
  })
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateProfile(
    @Req() request: Request,
    @Body() updateUserProfileDto: UpdateUserProfileDto,
  ): Promise<User> {
    return this.usersService.updateProfile(request, updateUserProfileDto);
  }

  @Patch(':userId/reset-password')
  async requestReset(
    @Param('userId') userId: string,
    @Body() dto: RequestResetPasswordDto,
  ): Promise<void> {
    const id = Number(userId);
    if (!Number.isFinite(id)) throw new BadRequestException('Invalid userId');

    await this.usersService.requestPasswordReset(id, dto.email);
  }

  @Patch('new/password')
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<void> {
    await this.usersService.resetPasswordWithToken(dto.token, dto.password);
  }
}
