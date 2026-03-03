import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  Patch,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAdminAuthGuard } from 'src/auth/jwt-admin-auth.guard';
import { UserSearchDto } from 'src/users/dto/search-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { UserListResponseDto } from 'src/users/dto/user-response.dto';
import { User } from 'src/users/entities/user.entity';
import { UsersService } from 'src/users/users.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { AdminService } from './admin.service';
import { EditUserDto } from 'src/users/dto/edit-user.dto';
@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly adminService: AdminService,
  ) {}

  @Post('/users')
  @UseGuards(JwtAdminAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new user (Admin)',
    description:
      'Creates a new user with full details. ALL ROLES ARE ALLOWED including SUPER_ADMIN.',
  })
  @ApiResponse({
    status: 201,
    description: 'The user has been successfully created.',
    type: User,
  })
  @ApiBody({ type: CreateAdminDto })
  create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminService.create(createAdminDto);
  }

  @Get('/users')
  @UseGuards(JwtAdminAuthGuard)
  @ApiOperation({
    summary: 'Get all users',
    description: 'Retrieves a list of all users with optional filters.',
  })
  @ApiResponse({
    status: 200,
    description: 'Users fetched successfully',
    type: UserListResponseDto,
  })
  findAll(
    @Request() req: any,
    @Query() filters: UserSearchDto,
  ): Promise<UserListResponseDto> {
    return this.usersService.findAll(req.user, filters);
  }

  @Patch('/users/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAdminAuthGuard)
  @ApiParam({ name: 'id', type: Number, example: 1 })
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: EditUserDto,
  ): Promise<User> {
    return this.usersService.updateUser(id, dto);
  }

  @Delete('users/:id')
  @UseGuards(JwtAdminAuthGuard)
  @ApiOperation({
    summary: 'Soft Delete a user by ID',
    description: 'Soft deletes a user by marking them as inactive.',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  remove(@Param('id') id: string): Promise<void> {
    return this.usersService.remove(+id);
  }

  @Delete('users/:id/')
  @ApiBearerAuth()
  @UseGuards(JwtAdminAuthGuard)
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'User ID to deactivate',
  })
  async deactivateUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
