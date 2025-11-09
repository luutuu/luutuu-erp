import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, HydratedDocument, Types as MongooseTypes } from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME, UserRole } from './user.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { ROLE_SCHEMA_COLLECTION_NAME } from 'src/setting/role/role.interface';

// 表结构
@Schema()
class SchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop({ trim: true, lowercase: true })
  email?: string; // 邮箱

  @Prop({ required: true, trim: true })
  phone: string; // 手机号

  @Prop({ required: true, trim: true })
  name: string; // 姓名

  @Prop()
  photo?: string; // 头像

  @Prop()
  password?: string; // 密码

  @Prop()
  salt?: string; // 加盐

  @Prop({ default: false })
  isRegister?: boolean; // 是否完成注册

  @Prop({ default: false })
  isRoot?: boolean; // 是否是超级管理员

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: TENANT_SCHEMA_COLLECTION_NAME,
  })
  tenantId?: MongooseTypes.ObjectId; // tenantId

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: TENANT_SCHEMA_COLLECTION_NAME,
  })
  orgId?: MongooseTypes.ObjectId; // orgId

  @Prop({
    type: [MongooseSchema.Types.ObjectId],
    ref: ROLE_SCHEMA_COLLECTION_NAME,
  })
  roles?: MongooseTypes.ObjectId[]; // role权限

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: USER_SCHEMA_COLLECTION_NAME,
  })
  createUser?: MongooseTypes.ObjectId; // 创建者

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: USER_SCHEMA_COLLECTION_NAME,
  })
  updateUser?: MongooseTypes.ObjectId; // 创建者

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

export namespace UserSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SchemaClass);
  export const SCHEMA_COLLECTION_NAME = USER_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>;
  export type Meta = Omit<SchemaClass, keyof SchemaNamespace.DefaultSchemaClass>; // 元数据类型
}
