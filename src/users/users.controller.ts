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
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAdminAuthGuard } from 'src/auth/jwt-admin-auth.guard';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateUserProfileDto } from './dto/types';
import { JwtUserAuthGuard } from 'src/auth/jwt-user-auth.guard';
import { RequestResetPasswordDto } from './dto/request-reset.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('update-profile')
  @UseGuards(JwtUserAuthGuard)
  @ApiOperation({
    summary: 'Reset user profile details',
    description: 'Allows the user to update their profile details.',
  })
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateProfile(
    @Req() request: Request,
    @Body() updateUserProfileDto: UpdateUserProfileDto,
  ): Promise<void> {
    return this.usersService.updateProfile(request, updateUserProfileDto);
  }

  @Patch(':userId/reset-password')
  async requestReset(
    @Param('userId') userId: string,
    @Body() dto: RequestResetPasswordDto,
  ) {
    const id = Number(userId);
    if (!Number.isFinite(id)) throw new BadRequestException('Invalid userId');

    await this.usersService.requestPasswordReset(id, dto.email);

    return { success: true };
  }

  @Patch(':userId/password')
  async resetPassword(
    @Param('userId') userId: string,
    @Body() dto: ResetPasswordDto,
  ) {
    const id = Number(userId);
    if (!Number.isFinite(id)) throw new BadRequestException('Invalid userId');

    await this.usersService.resetPasswordWithToken(id, dto.token, dto.password);

    return { success: true };
  }
}
