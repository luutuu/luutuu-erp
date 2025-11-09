import { Transform } from 'class-transformer';
import { IsString, IsEnum, IsBoolean, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';
import { ObjectId, Types as MongooseTypes } from 'mongoose';
import { TaxesSchemaNamespace } from './taxes.schema';

export const TAXES_SCHEMA_COLLECTION_NAME = 'taxes';

export type TaxesFieldImplementsTypedef = Partial<InterfaceSchemaFieldImplements<TaxesSchemaNamespace.SchemaTypedef>>;

export class AddTaxesParamsDto implements TaxesFieldImplementsTypedef {
  @IsString()
  name: string;

  @IsString()
  value: string;

  @IsBoolean()
  isDefault: boolean;

  @IsBoolean()
  enable: boolean;

  @IsString()
  desc: string;
}

export class UpdateTaxesParamsDto implements TaxesFieldImplementsTypedef {
  @IsNotEmpty()
  @IsString()
  _id: string;

  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  value: string;

  @IsOptional()
  @IsBoolean()
  enable: boolean;

  @IsOptional()
  @IsBoolean()
  isDefault: boolean;

  @IsOptional()
  @IsString()
  desc: string;
}

export class DeleteTaxesParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}

export class ListTaxesParamsDto implements Partial<Pagination.SearchParams<TaxesSchemaNamespace.SchemaTypedef>> {
  @IsOptional()
  @Transform(
    ({ value }) => {
      // 处理字符串 'true'/'false' 或布尔值
      if (typeof value === 'string') {
        return value.toLowerCase() === 'true';
      }
      return Boolean(value);
    },
    { toClassOnly: true }
  ) // 确保在转换为类实例时执行
  @IsBoolean() // 验证转换后的结果是布尔值
  isDefault?: boolean;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageNo?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageSize?: number;

  @IsOptional()
  @Transform(
    ({ value }) => {
      // 处理字符串 'true'/'false' 或布尔值
      if (typeof value === 'string') {
        return value.toLowerCase() === 'true';
      }
      return Boolean(value);
    },
    { toClassOnly: true }
  ) // 确保在转换为类实例时执行
  @IsBoolean() // 验证转换后的结果是布尔值
  enable?: boolean;
}

export class QueryByIdsParamsDto {
  @IsString()
  _ids: string;
}
