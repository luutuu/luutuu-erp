import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types as MongooseTypes } from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { PROJECT_SCHEMA_COLLECTION_NAME } from 'src/setting/project/project.interface';
import {
  CUSTOMER_SCHEMA_COLLECTION_NAME,
  CustomerContractTypeEnum,
  CustomerStatusEnum,
  CustomerTypeEnum,
} from './customer.interface';
import { CATEGORY_SCHEMA_COLLECTION_NAME } from '../category/category.interface';

// 产品表结构
@Schema()
class SchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop()
  name: string;

  @Prop({
    enum: CustomerTypeEnum,
    type: Number,
  })
  type: CustomerTypeEnum; // 客户类型，个人还是公司

  @Prop({
    enum: CustomerStatusEnum,
    type: Number,
  })
  status: CustomerStatusEnum; // 客户状态，正式客户还是非正式客户

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: USER_SCHEMA_COLLECTION_NAME,
  })
  manager: MongooseTypes.ObjectId; // 负责人

  @Prop({
    enum: CustomerContractTypeEnum,
    type: Number,
  })
  contactType: CustomerContractTypeEnum; // 联系类型

  @Prop()
  contact: string; // 联系方式

  @Prop()
  desc: string; // 客户描述

  @Prop({
    type: [MongooseSchema.Types.ObjectId],
    ref: CATEGORY_SCHEMA_COLLECTION_NAME,
  })
  tags: MongooseTypes.ObjectId[];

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

export namespace CustomerSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SchemaClass);
  export const SCHEMA_COLLECTION_NAME = CUSTOMER_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>; // toObject之后的类型
  export type Meta = Omit<SchemaClass, keyof SchemaNamespace.DefaultSchemaClass>; // 元数据类型
}
