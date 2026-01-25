import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { UserPermissionsService } from './user-permissions.service';
import { CreateUserPermissionDto } from './dto/create-user-permission.dto';
import { JwtAdminAuthGuard } from 'src/auth/jwt-admin-auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { UserPermission } from './entities/user-permission.entity';

@ApiTags('User Permissions')
@ApiBearerAuth()
@Controller('user-permissions')
export class UserPermissionsController {
  constructor(
    private readonly userPermissionsService: UserPermissionsService,
  ) {}

  @Post()
  @UseGuards(JwtAdminAuthGuard)
  @ApiOperation({
    summary: 'Create a new user permission',
    description:
      'Allows an admin to assign a specific permission to a user by providing user ID and permission ID.',
  })
  @ApiBody({ type: CreateUserPermissionDto })
  @ApiResponse({
    status: 201,
    description: 'User permission created successfully.',
    type: UserPermission,
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  create(@Body() createUserPermissionDto: CreateUserPermissionDto) {
    return this.userPermissionsService.create(createUserPermissionDto);
  }

  @Get()
  @UseGuards(JwtAdminAuthGuard)
  @ApiOperation({
    summary: 'Get all user permissions',
    description: 'Returns a list of all user permission records in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of user permissions',
    type: [UserPermission],
  })
  findAll() {
    return this.userPermissionsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAdminAuthGuard)
  @ApiOperation({
    summary: 'Get a specific user permission',
    description: 'Fetch a specific user permission record by its unique ID.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'ID of the user permission',
  })
  @ApiResponse({
    status: 200,
    description: 'User permission found',
    type: UserPermission,
  })
  @ApiResponse({ status: 404, description: 'User permission not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userPermissionsService.findOne(id);
  }

  @Delete(':id')
  @UseGuards(JwtAdminAuthGuard)
  @ApiOperation({
    summary: 'Delete a user permission',
    description:
      'Delete a specific user permission by ID. This action is restricted to admins.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'ID of the user permission to delete',
  })
  @ApiResponse({
    status: 200,
    description: 'User permission deleted successfully.',
  })
  @ApiResponse({ status: 404, description: 'User permission not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userPermissionsService.remove(id);
  }
}
