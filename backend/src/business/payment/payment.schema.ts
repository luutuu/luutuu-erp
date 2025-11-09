import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types as MongooseTypes } from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { PROJECT_SCHEMA_COLLECTION_NAME } from 'src/setting/project/project.interface';
import { PAYMENT_SCHEMA_COLLECTION_NAME } from './payment.interface';
import { CUSTOMER_SCHEMA_COLLECTION_NAME } from '../customer/customer.interface';
import { PAYMODE_SCHEMA_COLLECTION_NAME } from 'src/setting/paymode/paymode.interface';
import { ORDER_SCHEMA_COLLECTION_NAME } from '../order/order.interface';

// 产品表结构
@Schema()
class SchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: ORDER_SCHEMA_COLLECTION_NAME,
  })
  order: MongooseTypes.ObjectId; // 订单

  @Prop()
  orderIndex: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: CUSTOMER_SCHEMA_COLLECTION_NAME,
  })
  customer: MongooseTypes.ObjectId; // 客户

  @Prop()
  customerName: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: USER_SCHEMA_COLLECTION_NAME,
  })
  manager: MongooseTypes.ObjectId;

  @Prop()
  managerName: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: PAYMODE_SCHEMA_COLLECTION_NAME,
  })
  paymode: MongooseTypes.ObjectId;

  @Prop()
  paymodeName: string;

  @Prop()
  value: string; // 付款金额

  @Prop()
  payDate: number; // 支付时间

  @Prop()
  desc: string; // 描述

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: PROJECT_SCHEMA_COLLECTION_NAME,
  })
  projectId: MongooseTypes.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: TENANT_SCHEMA_COLLECTION_NAME,
  })
  tenantId: MongooseTypes.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: USER_SCHEMA_COLLECTION_NAME,
  })
  createUser: MongooseTypes.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: USER_SCHEMA_COLLECTION_NAME,
  })
  updateUser: MongooseTypes.ObjectId;

  @Prop({ default: true })
  enable: boolean; // 是否可用

  @Prop()
  createtime: number; // 创建时间

  @Prop()
  updatetime: number; // 更新时间

  @Prop({ default: false })
  deleteFlag: boolean; // 删除时间

  @Prop()
  deletetime?: number; // 删除时间
}

export namespace PaymentSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SchemaClass);
  export const SCHEMA_COLLECTION_NAME = PAYMENT_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>; // toObject之后的类型
  export type Meta = Omit<SchemaClass, keyof SchemaNamespace.DefaultSchemaClass>; // 元数据类型
}
