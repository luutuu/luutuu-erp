import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  HydratedDocument,
  Schema as MongooseSchema,
  Types as MongooseTypes,
} from 'mongoose';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { ROLE_SCHEMA_COLLECTION_NAME } from '../role/role.interface';
import { ORG_SCHEMA_COLLECTION_NAME } from './org.interface';

// 表结构
@Schema()
class SchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop()
  name: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: TENANT_SCHEMA_COLLECTION_NAME,
  })
  tenantId: MongooseTypes.ObjectId; // tenantId

  @Prop({ type: MongooseSchema.Types.ObjectId }) // 这里可能是 tenant的Id，也可能是Org的Id
  pid: MongooseTypes.ObjectId; // tenantId

  @Prop({
    type: [MongooseSchema.Types.ObjectId],
    ref: ROLE_SCHEMA_COLLECTION_NAME,
  })
  roles: MongooseTypes.ObjectId[];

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

export namespace OrgSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SchemaClass);
  export const SCHEMA_COLLECTION_NAME = ORG_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>;
  export type Meta = Omit<
    SchemaClass,
    keyof SchemaNamespace.DefaultSchemaClass
  >; // 元数据类型
}
