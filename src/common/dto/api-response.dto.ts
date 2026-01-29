import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiResponseDto<T> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Request successful' })
  message: string;

  data: T;
}

export class PaginatedResponseDto<T> extends ApiResponseDto<T> {
  @ApiPropertyOptional({ example: 1 })
  page?: number;

  @ApiPropertyOptional({ example: 10 })
  limit?: number;

  @ApiPropertyOptional({ example: 100 })
  count?: number;

  @ApiPropertyOptional({ example: 10 })
  lastPage?: number;
}
