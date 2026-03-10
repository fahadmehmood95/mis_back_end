export class DistrictDto {
  id: number;
  name: string;
}

export class FacilityResponseDto {
  id: number;
  name: string;
  districtId: number;
  district: DistrictDto;
}
