import { BadRequestException, Injectable } from '@nestjs/common';
import { DeepPartial, ObjectLiteral, Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ServiceUtility {
  constructor() {}

  public async handleNestedUpdate<T extends ObjectLiteral>(
    existingEntity: T | null | undefined,
    newData: any | null | undefined,
    repository: Repository<T>,
  ): Promise<T | null> {
    if (newData === null) {
      return null;
    }

    if (newData === undefined) {
      return existingEntity ?? null;
    }

    if (existingEntity) {
      const mappedData = this.mapDtoToEntityData(newData);
      return await repository.save({
        ...existingEntity,
        ...mappedData,
      } as DeepPartial<T>);
    }

    const mappedData = this.mapDtoToEntityData(newData);
    return await repository.save(
      repository.create(mappedData as DeepPartial<T>),
    );
  }

  public async handleRequiredNestedUpdate<T extends ObjectLiteral>(
    existingEntity: T | null | undefined,
    newData: any | null | undefined,
    repository: Repository<T>,
    entityName: string,
  ): Promise<T> {
    const result = await this.handleNestedUpdate(
      existingEntity,
      newData,
      repository,
    );
    if (result === null) {
      throw new BadRequestException(`${entityName} cannot be set to null`);
    }
    return result;
  }

  public excelBool(value: any): boolean | null {
    if (value === null || value === undefined) return null;
    if (typeof value === 'boolean') return value;

    const v = String(value).trim().toLowerCase();

    if (v === 'true' || v === '1' || v === 'yes' || v === 'y') return true;
    if (v === 'false' || v === '0' || v === 'no' || v === 'n') return false;

    return null;
  }

  private parseDailyDosage(dosage?: string | null): number {
    if (!dosage) {
      return 0;
    }

    const tokens = dosage
      .split(/[^0-9.]+/)
      .map((token) => token.trim())
      .filter((token) => token.length > 0);

    if (tokens.length === 0) {
      return 0;
    }

    return tokens.reduce((total, token) => {
      const value = Number(token);
      return Number.isFinite(value) ? total + value : total;
    }, 0);
  }

  private calculateDaysBetween(start: Date, end: Date): number {
    const startDate = new Date(start);
    const endDate = new Date(end);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    const diffMs = endDate.getTime() - startDate.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }

  private calculateAgeInDays(dob: Date): number {
    const now = new Date();
    const birth = new Date(dob);
    const diffMs = now.getTime() - birth.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }

  private normalizeDate(value: Date | string): Date {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid date provided.');
    }
    date.setHours(0, 0, 0, 0);
    return date;
  }

  public async generateRandomPassword(): Promise<{
    rawPassword: string;
    hashedPassword: string;
  }> {
    const rawPassword = randomBytes(10).toString('hex');
    const hashedPassword = await bcrypt.hash(rawPassword, 12);

    return {
      rawPassword,
      hashedPassword,
    };
  }

  public mapDtoToEntityData(dtoData: any): any {
    if (!dtoData || typeof dtoData !== 'object') {
      return dtoData;
    }
    const mappedData = Object.keys(dtoData).reduce((acc, key) => {
      if (dtoData[key] !== undefined) {
        acc[key] = dtoData[key];
      }
      return acc;
    }, {} as any);

    return mappedData;
  }
}
