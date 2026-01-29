import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserStatus } from 'src/common/enums/enums';

export class UserRoleResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Vendor' })
  name: string;
}

export class UserDistrictResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Karachi' })
  name: string;
}

export class UserPermissionPayloadDto {
  @ApiPropertyOptional({ type: 'array', items: { type: 'object' } })
  payload: Record<string, any>[];
}

export class UserListItemDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'John' })
  first_name: string;

  @ApiProperty({ example: 'Doe' })
  last_name: string;

  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @ApiProperty({ enum: UserStatus, example: UserStatus.ACTIVE })
  status: UserStatus;

  @ApiPropertyOptional({ example: 1 })
  district_id: number | null;

  @ApiPropertyOptional({ type: UserRoleResponseDto })
  role: UserRoleResponseDto;

  @ApiPropertyOptional({ type: UserDistrictResponseDto })
  district: UserDistrictResponseDto;
}

export class UserListResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Users fetched successfully' })
  message: string;

  @ApiProperty({ type: [UserListItemDto] })
  data: UserListItemDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 100 })
  count: number;

  @ApiProperty({ example: 10 })
  lastPage: number;
}
