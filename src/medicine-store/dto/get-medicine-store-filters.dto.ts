import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import { PaginationDto } from 'src/common/utils/pagination.dto';

export class GetMedicineStoreFiltersDto extends PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  districtId?: number;
}
