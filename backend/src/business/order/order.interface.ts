import { IsString, IsEnum, IsBoolean, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { OrderContentItemClass, OrderSchemaNamespace } from './order.schema';
import { Transform, Type } from 'class-transformer';
import { Types as MongooseTypes } from 'mongoose';

export const ORDER_SCHEMA_COLLECTION_NAME = 'orders';

export type OrderFieldImplementsTypedef = Partial<InterfaceSchemaFieldImplements<OrderSchemaNamespace.SchemaTypedef>>;
export type OrderContentImplementsTypedef = InterfaceSchemaFieldImplements<OrderContentItemClass>;

export enum OrderStatusEnum {
  DRAFT,
  PENDING,
  CANCELED,
  COMPLETED,
  FAILED,

  QUOTATION_DRAFT = 100,
  QUOTATION_PENDING,
  QUOTATION_ACCEPTED,
  QUOTATION_RESFUSED,
  QUOTATION_CLOSED,
}

export enum ContractTypeEnum {
  PHONE,
  WECHAT,
  QQ,
  EMAIL,
  OTHER,
}

export enum OrderTypeEnum {
  FORMAL, // 正式订单
  CUSTOMER_QUOTATION, // 客户报价
  CUSTOMER_POTENTIAL_QUTATION, // 潜在客户报价
}

export class GetDashboardCollectParamsDto {
  @IsOptional()
  @IsString({ each: true })
  days?: string[];
}

export class GetDashboardTrendParamsDto {
  @IsOptional()
  @IsString()
  range?: 'week' | 'month' | 'year'; // 日期范围
}

export class GetDashboardUnpaidParamsDto {}

export class ListOrderParamsDto implements Partial<Pagination.SearchParams<OrderSchemaNamespace.SchemaTypedef>> {
  @Transform(({ value }) => +value)
  @IsEnum(OrderTypeEnum)
  type: OrderTypeEnum;

  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsEnum(OrderStatusEnum)
  status: OrderStatusEnum;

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

export class OrderContentItemTypeClass implements InterfaceSchemaFieldImplements<OrderContentItemClass> {
  @IsString()
  productId: string;

  @IsString()
  productName: string;

  @IsString()
  unit: string;

  @IsNumber()
  quantity: number;

  @IsString()
  price: string;

  @IsString()
  totalPrice: string;
}

export class AddOrderParamsDto implements OrderFieldImplementsTypedef {
  @IsNumber()
  @IsEnum(OrderTypeEnum)
  type: OrderTypeEnum;

  @IsNumber()
  @IsEnum(OrderStatusEnum)
  status: OrderStatusEnum;

  @IsString()
  customer: string; // 客户

  @IsString()
  customerName: string; // 客户

  @IsNumber()
  contactType: ContractTypeEnum; // 联系类型

  @IsString()
  contact: string; // 联系方式

  @IsString()
  manager: string; // 负责人

  @IsString()
  managerName: string; // 负责人

  @Transform(({ value }) => +value)
  @IsNumber()
  endDate: number; // 结束时间

  @IsArray()
  @ValidateNested({ each: true }) // 递归验证数组中的每个元素
  @Type(() => OrderContentItemTypeClass) // 指定数组元素的类型
  content: OrderContentImplementsTypedef[]; // 订单内容

  // @Transform(({ value }) => +value)
  // @IsNumber()
  // totalPrice: number;

  @IsString()
  desc: string; // 描述

  @IsString()
  taxes: string; // 税率

  @IsString()
  taxesName: string; // 税率

  @IsString()
  taxesId: string; // 税率Id
}

export class QuotationGenerateOrderParamsDto {
  @IsString()
  _id: string; // 报价单ID
}

export class UpdateOrderParamsDto implements OrderFieldImplementsTypedef {
  @IsString()
  _id: string;

  @IsOptional()
  @IsNumber()
  @IsEnum(OrderTypeEnum)
  type?: OrderTypeEnum;

  @IsOptional()
  @IsNumber()
  @IsEnum(OrderStatusEnum)
  status?: OrderStatusEnum;

  @IsOptional()
  @IsNumber()
  contactType?: ContractTypeEnum; // 联系类型

  @IsOptional()
  @IsString()
  contact?: string; // 联系方式

  @IsOptional()
  @IsString()
  customer?: string; // 客户

  @IsOptional()
  @IsString()
  customerName: string; // 客户

  @IsOptional()
  @IsString()
  manager?: string; // 负责人

  @IsOptional()
  @IsString()
  managerName?: string; // 负责人

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  endDate?: number; // 结束时间

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true }) // 递归验证数组中的每个元素
  @Type(() => OrderContentItemTypeClass) // 指定数组元素的类型
  content?: OrderContentImplementsTypedef[]; // 订单内容

  // @Transform(({ value }) => +value)
  // @IsNumber()
  // totalPrice: number;

  @IsOptional()
  @IsString()
  desc?: string; // 描述

  @IsOptional()
  @IsString()
  taxes?: string; // 税率

  @IsOptional()
  @IsString()
  taxesName?: string; // 负责人

  @IsOptional()
  @IsString()
  taxesId?: string; // 税率Id
}

export class DeleteOrderParamsDto {
  @IsString()
  _id: string;
}

export interface DashboardTenderRangeResponseTypedef {
  last: Record<string, { order: number; total: number }>;
  this: Record<string, { order: number; total: number }>;
}
