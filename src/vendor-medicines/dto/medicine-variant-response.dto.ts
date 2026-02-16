import { ApiProperty } from '@nestjs/swagger';
import { MedicineUnit } from 'src/common/enums/enums';
import { MedicineDto } from 'src/medicine/dto/medicine-response.dto';

export class MedicineVariantWithMedicineDto {
  @ApiProperty({ example: 30 })
  id: number;

  @ApiProperty({ type: () => MedicineDto })
  medicine: MedicineDto;

  @ApiProperty({ example: '1.2 g' })
  strength: string;

  @ApiProperty({ enum: MedicineUnit, example: MedicineUnit.INJECTION })
  unit: MedicineUnit;
}
