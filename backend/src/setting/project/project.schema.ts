import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  HydratedDocument,
  Schema as MongooseSchema,
  Types as MongooseTypes,
} from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import {
  PROJECT_SCHEMA_COLLECTION_NAME,
  ProjectPermissionsItemTypedef,
} from './project.interface';
import { ORG_SCHEMA_COLLECTION_NAME } from '../org/org.interface';

// 表结构
@Schema()
class ProjectSchemaClass implements SchemaNamespace.DefaultSchemaClass {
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

  @Prop({
    default: [],
    type: [
      {
        _id: false,
        type: {
          type: String,
          enum: ['org', 'user'],
          required: true,
        },
        userId: {
          type: MongooseSchema.Types.ObjectId,
          refPath: USER_SCHEMA_COLLECTION_NAME,
          required: (doc: ProjectPermissionsItemTypedef) => doc && doc.type === 'user',
        },
        orgId: {
          type: MongooseSchema.Types.ObjectId,
          refPath: ORG_SCHEMA_COLLECTION_NAME,
          required: (doc: ProjectPermissionsItemTypedef) => doc && doc.type === 'org',
        },
      },
    ],
  })
  permissions?: ProjectPermissionsItemTypedef[];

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

export namespace ProjectSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(ProjectSchemaClass);
  export const SCHEMA_COLLECTION_NAME = PROJECT_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = ProjectSchemaClass; // schema类型
  export type Data = HydratedDocument<ProjectSchemaClass>; // schema类型
  export type DataObject = MongoDataObject<ProjectSchemaClass>; // toObject之后的类型
  export type Meta = Omit<
    ProjectSchemaClass,
    keyof SchemaNamespace.DefaultSchemaClass
  >; // 元数据类型
}
