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
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { JwtAdminAuthGuard } from 'src/auth/jwt-admin-auth.guard';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateUserProfileDto } from './dto/types';
import { JwtUserAuthGuard } from 'src/auth/jwt-user-auth.guard';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Put('reset-password/:id')
  @UseGuards(JwtAdminAuthGuard)
  @ApiOperation({
    summary: 'Reset user password',
    description: 'Allows the super admin to reset a user’s password by ID.',
  })
  @ApiParam({ name: 'id', type: Number })
  @UsePipes(new ValidationPipe({ whitelist: true }))
  reset_password(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: ResetPasswordDto,
  ): Promise<void> {
    return this.usersService.resetPassword(req.user.sub, +id, body.password);
  }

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
}
