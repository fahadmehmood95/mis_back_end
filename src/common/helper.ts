import { randomInt } from 'crypto';
import * as dayjs from 'dayjs';

export function generateMrNo(year: number, facilityId: number): number {
  const yy = year.toString().slice(-2);
  const randomNumber = randomInt(10000, 100000).toString();
  return parseInt(yy + facilityId.toString() + randomNumber, 10);
}

export function isUnderFive(dob: string): boolean {
  if (!dob) return false;
  const age = dayjs().diff(dayjs(dob), 'year');
  return age < 5;
}
