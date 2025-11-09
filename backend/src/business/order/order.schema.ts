import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, {
  HydratedDocument,
  Model,
  Schema as MongooseSchema,
  Types as MongooseTypes,
  Mongoose,
} from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { PROJECT_SCHEMA_COLLECTION_NAME } from 'src/setting/project/project.interface';
import { ContractTypeEnum, ORDER_SCHEMA_COLLECTION_NAME, OrderStatusEnum, OrderTypeEnum } from './order.interface';
import { CUSTOMER_SCHEMA_COLLECTION_NAME } from '../customer/customer.interface';
import { PRODUCT_SCHEMA_COLLECTION_NAME } from '../product/product.interface';
import { TAXES_SCHEMA_COLLECTION_NAME } from '../../setting/taxes/taxes.interface';

@Schema()
export class OrderContentItemClass {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: PRODUCT_SCHEMA_COLLECTION_NAME })
  productId: MongooseTypes.ObjectId;

  @Prop()
  productName: string;

  @Prop()
  unit: string;

  @Prop()
  quantity: number;

  @Prop()
  price: string;

  @Prop()
  totalPrice: string;
}

// 订单表结构
@Schema()
class SchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop({
    type: Number,
    enum: OrderTypeEnum,
  })
  type: OrderTypeEnum; // 订单类型

  @Prop({
    type: Number,
    enum: OrderStatusEnum,
  })
  status: OrderStatusEnum;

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
  manager: MongooseTypes.ObjectId; // 负责人

  @Prop()
  managerName: string;

  @Prop({
    enum: ContractTypeEnum,
    type: Number,
  })
  contactType: ContractTypeEnum; // 联系类型

  @Prop()
  contact: string; // 联系方式

  @Prop()
  endDate: number; // 结束时间

  @Prop({
    type: [OrderContentItemClass],
    default: [],
  })
  content: OrderContentItemClass[]; // 订单内容

  @Prop()
  subTotalPrice: string;

  @Prop()
  totalPrice: string;

  @Prop()
  taxes: string;

  @Prop()
  taxesName: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: TAXES_SCHEMA_COLLECTION_NAME,
  })
  taxesId: MongooseTypes.ObjectId;

  @Prop()
  desc: string; // 描述

  @Prop({ type: Number, default: 0 })
  payAmount?: number; // 已支付金额

  @Prop({
    type: Number,
    unique: true, // 确保唯一性
    index: true, // 添加索引
    background: true,
  })
  index: number; // 订单编号

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: ORDER_SCHEMA_COLLECTION_NAME,
    required: false,
  })
  relatedQuotationId?: MongooseTypes.ObjectId; // 相关报价单ID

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

const _Schema = SchemaFactory.createForClass(SchemaClass);

export namespace OrderSchemaNamespace {
  export const Schema = _Schema;
  export const SCHEMA_COLLECTION_NAME = ORDER_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>; // toObject之后的类型
  export type Meta = Omit<SchemaClass, keyof SchemaNamespace.DefaultSchemaClass>; // 元数据类型
}
