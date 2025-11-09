import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';
import { PROJECT_SCHEMA_COLLECTION_NAME } from 'src/setting/project/project.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { Schema as MongooseSchema, Types as MongooseTypes } from 'mongoose';
import { COUNTER_COLLECTION_NAME } from './counter.interface';

@Schema()
export class SchemaClass extends Document {
  @Prop({ required: true, type: String })
  name: string; // 明确指定类型为 string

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

  @Prop({ default: 0 })
  seq: number; // 当前序列值
}

export const CounterSchema = SchemaFactory.createForClass(SchemaClass);

CounterSchema.index({ tenantId: 1, projectId: 1, name: 1 }, { unique: true });

export namespace CounterSchemaNamespace {
  export const Schema = CounterSchema;
  export const SCHEMA_COLLECTION_NAME = COUNTER_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>; // toObject之后的类型
  export type Meta = Omit<SchemaClass, keyof SchemaNamespace.DefaultSchemaClass>; // 元数据类型
}
