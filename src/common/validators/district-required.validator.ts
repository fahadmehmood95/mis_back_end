// src/common/validators/district-required-for-role.validator.ts
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'DistrictRequiredForRole', async: false })
export class DistrictRequiredForRole implements ValidatorConstraintInterface {
  validate(_value: any, args: ValidationArguments) {
    const obj = args.object as any;

    const roleId = obj.role_id;
    const districtId = obj.district_id;

    if (roleId === undefined || roleId === null) return true;

    const ROLES_REQUIRING_DISTRICT = new Set<number>([2, 3]);

    if (!ROLES_REQUIRING_DISTRICT.has(roleId)) return true;

    return districtId !== undefined && districtId !== null;
  }

  defaultMessage(args: ValidationArguments) {
    return `district_id is required for the selected role`;
  }
}
