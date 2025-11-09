import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types as MongooseTypes } from 'mongoose';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { PROJECT_SCHEMA_COLLECTION_NAME } from 'src/setting/project/project.interface';
import { ImageClassDto, PRODUCT_SCHEMA_COLLECTION_NAME } from './product.interface';
import { SUPPLIER_SCHEMA_COLLECTION_NAME } from 'src/supplier/supplier.interface';
import { CATEGORY_SCHEMA_COLLECTION_NAME } from '../category/category.interface';

@Schema({ _id: false })
export class ImageSchemaClass {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true, match: /^https?:\/\// })
  url: string;
}
// 产品表结构
@Schema()
class SchemaClass implements SchemaNamespace.DefaultSchemaClass {
  // 产品编号
  @Prop()
  code: string;

  @Prop()
  name: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: CATEGORY_SCHEMA_COLLECTION_NAME,
  })
  categoryId: MongooseTypes.ObjectId; // 产品分类ID

  @Prop()
  unit: string; // 单位

  @Prop()
  desc: string; // 产品描述

  @Prop()
  isPurchase: boolean; // 是否从供应商采购

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: SUPPLIER_SCHEMA_COLLECTION_NAME,
    required: function (this: SchemaClass) {
      return this.isPurchase; // 仅当 isPurchase 为 true 时才需要供应商
    },
  })
  purchaseSupplier?: MongooseTypes.ObjectId; // 产品分类ID

  @Prop()
  isSale: boolean; // 是否促销

  @Prop()
  stock: number; // 库存数量

  @Prop()
  stockWarning: number; // 库存预警数量

  @Prop()
  price: number; // 产品价格

  @Prop()
  cost: number; // 产品成本

  @Prop({ default: [], type: [ImageSchemaClass] })
  images: ImageClassDto[]; // 产品图片

  // @Prop()
  // barcode: string; // 产品条形码

  // @Prop()
  // sku: string; // 产品SKU
  // @Prop()
  // skuName: string; // 产品SKU名称
  // @Prop()
  // skuDesc: string; // 产品SKU描述
  // @Prop()
  // skuUnit: string; // 产品SKU单位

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

export namespace ProductSchemaNamespace {
  export const Schema = SchemaFactory.createForClass(SchemaClass);
  export const SCHEMA_COLLECTION_NAME = PRODUCT_SCHEMA_COLLECTION_NAME; // collection名称
  export type SchemaTypedef = SchemaClass; // schema类型
  export type Data = HydratedDocument<SchemaClass>; // schema类型
  export type DataObject = MongoDataObject<SchemaClass>; // toObject之后的类型
  export type Meta = Omit<SchemaClass, keyof SchemaNamespace.DefaultSchemaClass>; // 元数据类型
}
