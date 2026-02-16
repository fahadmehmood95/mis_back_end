import { IsNumber, IsOptional, Min, Matches } from 'class-validator';

export const CONTRACT_YEAR_REGEX = /^\d{4}-\d{4}$/;

export class UpdateVendorMedicineDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  unitPrice?: number;

  @IsOptional()
  @Matches(CONTRACT_YEAR_REGEX)
  contractYear?: string;
}
