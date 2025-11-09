import { IsString, IsNotEmpty, IsOptional, isNumber, IsNumber } from 'class-validator';
import { PaymentSchemaNamespace } from './payment.schema';
import { Transform } from 'class-transformer';

export const PAYMENT_SCHEMA_COLLECTION_NAME = 'payments';

export type PaymentFieldImplementsTypedef = InterfaceSchemaFieldImplements<PaymentSchemaNamespace.SchemaTypedef>;

export class ListPaymentParamsDto implements Partial<Pagination.SearchParams<PaymentFieldImplementsTypedef>> {
  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  orderIndex: number;

  @IsOptional()
  @IsString()
  customerName: string; // 客户

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageNo?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageSize?: number;
}

export class AddPaymentParamsDto implements Partial<PaymentFieldImplementsTypedef> {
  @IsNumber()
  orderIndex: number;

  @IsString()
  customer: string; // 客户

  @IsString()
  customerName: string;

  @IsString()
  manager: string;

  @IsString()
  managerName: string;

  @IsString()
  paymode: string;

  @IsNumber()
  payDate: number; // 支付时间

  @IsString()
  order: string; // 订单

  @IsString()
  paymodeName: string;

  @IsString()
  value: string; // 付款金额

  @IsString()
  desc: string; // 描述
}

export class UpdatePaymentParamsDto implements Partial<PaymentFieldImplementsTypedef> {
  @IsString()
  _id: string;

  @IsOptional()
  @IsNumber()
  orderIndex: number;

  @IsOptional()
  @IsString()
  customer: string; // 客户

  @IsOptional()
  @IsString()
  customerName: string;

  @IsOptional()
  @IsString()
  manager: string;

  @IsOptional()
  @IsString()
  order: string;

  @IsOptional()
  @IsString()
  managerName: string;

  @IsOptional()
  @IsString()
  paymode: string;

  @IsOptional()
  @IsString()
  paymodeName: string;

  @IsOptional()
  @IsNumber()
  payDate: number; // 支付时间

  @IsOptional()
  @IsString()
  value: string; // 付款金额

  @IsOptional()
  @IsString()
  desc: string; // 描述
}

export class DeletePaymentParamsDto {
  @IsString()
  _id: string;
}
