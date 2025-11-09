import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  HydratedDocument,
  Schema as MongooseSchema,
  Types as MongooseTypes,
} from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { SUPPLIER_SCHEMA_COLLECTION_NAME, SupplierContractTypeEnum } from './supplier.interface';
import { PROJECT_SCHEMA_COLLECTION_NAME } from 'src/setting/project/project.interface';


// 表结构
@Schema()
class SupplierSchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop()
  name: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: USER_SCHEMA_COLLECTION_NAME,
  })
  manager: MongooseTypes.ObjectId; // 负责人

  @Prop()
  contactUser: string; // 联系人

  @Prop({
    enum: SupplierContractTypeEnum,
    type: Number
  })
  contactType: SupplierContractTypeEnum; // 联系类型

  @Prop()
  contact: string; // 联系方式

  @Prop()
  desc: string; // 备注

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

export namespace SupplierSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SupplierSchemaClass);
  export const SCHEMA_COLLECTION_NAME = SUPPLIER_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SupplierSchemaClass; // schema类型
  export type Data = HydratedDocument<SupplierSchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SupplierSchemaClass>; // toObject之后的类型
  export type Meta = Omit<
    SupplierSchemaClass,
    keyof SchemaNamespace.DefaultSchemaClass
  >; // 元数据类型
}
