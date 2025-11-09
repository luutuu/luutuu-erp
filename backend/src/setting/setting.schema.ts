import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  HydratedDocument,
  Schema as MongooseSchema,
  Types as MongooseTypes,
} from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { SETTING_CATEGORIES_SCHEMA_COLLECTION_NAME, SETTING_SCHEMA_COLLECTION_NAME, SettingValueTypeEnum } from './setting.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';


// 表结构
@Schema()
class SettingCategorySchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop()
  name: string;

  @Prop()
  index: number;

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

  @Prop({ default: false })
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

export namespace SettingCategorySchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SettingCategorySchemaClass);
  export const SCHEMA_COLLECTION_NAME = SETTING_CATEGORIES_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SettingCategorySchemaClass; // schema类型
  export type Data = HydratedDocument<SettingCategorySchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SettingCategorySchemaClass>; // toObject之后的类型
  export type Meta = Omit<
    SettingCategorySchemaClass,
    keyof SchemaNamespace.DefaultSchemaClass
  >; // 元数据类型
}
// 表结构
@Schema()
class SettingSchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop()
  name: string;

  @Prop()
  key: string;

  @Prop({ enum: SettingValueTypeEnum, type: Number })
  type: SettingValueTypeEnum;

  @Prop()
  value: string;

  @Prop()
  desc: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: SETTING_CATEGORIES_SCHEMA_COLLECTION_NAME,
  })
  categoryId?: MongooseTypes.ObjectId;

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

export namespace SettingSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SettingSchemaClass);
  export const SCHEMA_COLLECTION_NAME = SETTING_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SettingSchemaClass; // schema类型
  export type Data = HydratedDocument<SettingSchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SettingSchemaClass>; // toObject之后的类型
  export type Meta = Omit<
    SettingSchemaClass,
    keyof SchemaNamespace.DefaultSchemaClass
  >; // 元数据类型
  export type ValueTypeEnum = SettingValueTypeEnum;
}
