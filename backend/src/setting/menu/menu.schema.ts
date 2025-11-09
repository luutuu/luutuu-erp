import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  Schema as MongooseSchema,
  HydratedDocument,
  Types as MongooseTypes, Default__v,
} from 'mongoose';
import { TenantPlanTypeEnum } from 'src/tenant/tenant.schema';
import { UserSchemaNamespace } from 'src/user/user.schema';
import { MENU_SCHEMA_COLLECTION_NAME } from './menu.interface';

@Schema()
class SchemaClass implements SchemaNamespace.DefaultSchemaClass {
  @Prop()
  name: string;

  @Prop({
    validate: {
      validator: function (
        this: {
          _id: MongooseTypes.ObjectId;
        },
        v: string,
      ) {
        return v !== this._id?.toString();
      },
      message: '不能设置自己为父节点',
    },
    description: '父节点ID，不能等于当前节点ID',
  })
  pid: string;

  @Prop({ unique: false })
  value: string;

  @Prop()
  icon?: string;

  @Prop()
  index: number;

  @Prop({ enum: TenantPlanTypeEnum, type: Number })
  planAble: TenantPlanTypeEnum;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: UserSchemaNamespace.SCHEMA_COLLECTION_NAME,
  })
  createUser: MongooseTypes.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: UserSchemaNamespace.SCHEMA_COLLECTION_NAME,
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

export namespace MenuSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SchemaClass);
  export const SCHEMA_COLLECTION_NAME = MENU_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>;
  export type Meta = Omit<
    SchemaClass,
    keyof SchemaNamespace.DefaultSchemaClass
  >; // 元数据类型
}
