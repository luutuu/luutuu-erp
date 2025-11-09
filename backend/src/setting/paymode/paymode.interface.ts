export const PAYMODE_SCHEMA_COLLECTION_NAME = 'paymodes';
import { Transform } from 'class-transformer';
import { IsString, IsEnum, IsBoolean, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';
import { ObjectId, Types as MongooseTypes } from 'mongoose';
import { PaymodeSchemaNamespace } from './paymode.schema';

export const TAXES_SCHEMA_COLLECTION_NAME = 'taxes';

export type PaymodeFieldImplementsTypedef = Partial<
  InterfaceSchemaFieldImplements<PaymodeSchemaNamespace.SchemaTypedef>
>;

export class AddPaymodeParamsDto implements PaymodeFieldImplementsTypedef {
  @IsString()
  name: string;

  @IsBoolean()
  isDefault: boolean;

  @IsBoolean()
  enable: boolean;

  @IsString()
  desc: string;
}

export class UpdatePaymodeParamsDto implements PaymodeFieldImplementsTypedef {
  @IsNotEmpty()
  @IsString()
  _id: string;

  @IsOptional()
  @IsString()
  name: string;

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

export class DeletePaymodeParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}

export class ListPaymodeParamsDto implements Partial<Pagination.SearchParams<PaymodeSchemaNamespace.SchemaTypedef>> {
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
