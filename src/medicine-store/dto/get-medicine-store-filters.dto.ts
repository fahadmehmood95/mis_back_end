import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from 'src/common/utils/pagination.dto';

export class GetMedicineStoreFiltersDto extends PaginationDto {
  @ApiPropertyOptional({
    example: 'Paracetamol',
    description: 'Filter by medicine name (partial match)',
  })
  @IsOptional()
  @IsString()
  medicineName?: string;
}
