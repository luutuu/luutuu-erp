import { IsArray, IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { SupplierSchemaNamespace } from './supplier.schema';
import { Transform } from 'class-transformer';

export const SUPPLIER_SCHEMA_COLLECTION_NAME = 'suppliers';

export enum SupplierContractTypeEnum {
  PHONE,
  WECHAT,
  QQ,
  EMAIL,
  OTHER,
}

export type SupplierFieldImplementsTypedef = Partial<
  InterfaceSchemaFieldImplements<SupplierSchemaNamespace.SchemaTypedef>
>;

export class AddSupplierParamsDto implements SupplierFieldImplementsTypedef {
  @IsString()
  name: string;

  @IsString()
  manager: string;

  @IsString()
  contactUser: string;

  @IsString()
  contact: string;

  @Transform(({ value }) => +value)
  @IsEnum(SupplierContractTypeEnum)
  contactType: SupplierContractTypeEnum;

  @IsBoolean()
  enable: boolean;

  @IsString()
  desc: string;
}

export class UpdateSupplierParamsDto extends AddSupplierParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}

export class DeleteSupplierParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}

export class ListSupplierParamsDto implements Partial<Pagination.SearchParams<SupplierSchemaNamespace.SchemaTypedef>> {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  contactUser?: string;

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
