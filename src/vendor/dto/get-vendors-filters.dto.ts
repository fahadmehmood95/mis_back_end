// get-vendors-filters.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from 'src/common/utils/pagination.dto';

export class GetVendorsFiltersDto extends PaginationDto {
  @ApiPropertyOptional({ example: '12345-6' })
  @IsOptional()
  @IsString()
  taxNtnNo?: string;

  @ApiPropertyOptional({ example: 'Ahmed' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ example: 'Saud' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ example: 'ahmed@email.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: 'LIC-123' })
  @IsOptional()
  @IsString()
  licenseRegistrationNo?: string;
}
