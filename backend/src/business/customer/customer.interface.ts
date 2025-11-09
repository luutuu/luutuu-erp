import { Transform } from 'class-transformer';
import { IsString, IsEnum, IsBoolean, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';
import { CustomerSchemaNamespace } from './customer.schema';
import { ObjectId, Types as MongooseTypes } from 'mongoose';

export const CUSTOMER_SCHEMA_COLLECTION_NAME = 'customers';

export enum CustomerContractTypeEnum {
  PHONE,
  WECHAT,
  QQ,
  EMAIL,
  OTHER,
}

// 客户类型，个人还是公司
export enum CustomerTypeEnum {
  PERSONAL,
  COMPANY,
}

// 客户状态，正式客户还是非正式客户
export enum CustomerStatusEnum {
  FORMAL, // 正式客户
  INFORMAL, // 非正式客户
}

export type CustomerFieldImplementsTypedef = Partial<
  InterfaceSchemaFieldImplements<CustomerSchemaNamespace.SchemaTypedef>
>;

export class AddCustomerParamsDto implements CustomerFieldImplementsTypedef {
  @IsString()
  name: string;

  @Transform(({ value }) => +value)
  @IsEnum(CustomerTypeEnum)
  type: CustomerTypeEnum;

  @Transform(({ value }) => +value)
  @IsEnum(CustomerStatusEnum)
  status: CustomerStatusEnum;

  @IsString()
  manager: string;

  @IsString()
  contact: string;

  @Transform(({ value }) => +value)
  @IsEnum(CustomerContractTypeEnum)
  contactType: CustomerContractTypeEnum;

  @IsString({ each: true })
  tags: string[];

  @IsBoolean()
  enable: boolean;

  @IsString()
  desc: string;
}

export class UpdateCustomerParamsDto implements CustomerFieldImplementsTypedef {
  @IsNotEmpty()
  @IsString()
  _id: string;

  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsEnum(CustomerTypeEnum)
  type: CustomerTypeEnum;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsEnum(CustomerStatusEnum)
  status: CustomerStatusEnum;

  @IsOptional()
  @IsString()
  manager: string;

  @IsOptional()
  @IsString()
  contact: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsEnum(CustomerContractTypeEnum)
  contactType: CustomerContractTypeEnum;

  @IsOptional()
  @IsString({ each: true })
  tags: string[];

  @IsOptional()
  @IsBoolean()
  enable: boolean;

  @IsOptional()
  @IsString()
  desc: string;
}

export class DeleteCustomerParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}

export class ListCustomerParamsDto implements Partial<Pagination.SearchParams<CustomerSchemaNamespace.SchemaTypedef>> {
  @IsOptional()
  @Transform(({ value }) => +value)
  @IsEnum(CustomerStatusEnum)
  status: CustomerStatusEnum;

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

export class DashboardCollectParamsDto {}

export interface DashboardCollectResponseTypedef {
  // 正式客户数（未被删除）
  customerTotal: number;
  // 潜在客户数（未被删除）
  potentialTotal: number;
  // 个人正式客户（且未被删除）
  customerPersonal: number;
  // 公司正式客户（且未被删除）
  customerCompany: number;
  // 个人潜在客户（且未被删除）
  potentialPersonal: number;
  // 公司潜在客户（且未被删除）
  potentialCompany: number;
  // 被删除的潜在客户
  potentialDeleted: number;
  // 被删除的正式客户
  customerDeleted: number;
}
