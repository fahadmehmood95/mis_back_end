import { ApiProperty } from '@nestjs/swagger';
import { VendorMedicineResponseDto } from './vendor-medicine-response.dto';

class PaginationMetaDto {
  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  totalPages: number;
}

export class VendorMedicinePaginatedResponseDto {
  @ApiProperty({ type: [VendorMedicineResponseDto] })
  data: VendorMedicineResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto;
}
