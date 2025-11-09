import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ProductSchemaNamespace } from './product.schema';

export const PRODUCT_SCHEMA_COLLECTION_NAME = 'products';

export type ProductFieldImplementsTypedef = Partial<
  InterfaceSchemaFieldImplements<ProductSchemaNamespace.SchemaTypedef>
>;

export class ListProductsParamsDto implements Partial<Pagination.SearchParams<ProductFieldImplementsTypedef>> {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  pageNo?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  pageSize?: number;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  enable?: boolean;
}

export class ImageClassDto {
  @IsString()
  url: string;

  @IsString()
  name: string;
}

export class AddProductsParamsDto implements ProductFieldImplementsTypedef {
  @IsString()
  code: string; // 产品编号

  @IsString()
  name: string;

  @IsString()
  categoryId: string; // 产品分类ID

  @IsString()
  unit: string; // 单位

  @IsString()
  desc: string; // 产品描述

  @IsBoolean()
  isPurchase: boolean; // 是否从供应商采购

  @IsOptional()
  @IsString()
  purchaseSupplier?: string; // 供应商Id

  @IsBoolean()
  isSale: boolean; // 是否促销

  @IsNotEmpty()
  @Transform(({ value }) => +value)
  @IsInt({ message: '库存必须为整数' })
  stock: number; // 库存数量

  @IsNotEmpty()
  @Transform(({ value }) => +value)
  @IsInt({ message: '库存预警数量必须为整数' })
  stockWarning: number; // 库存预警数量

  @IsNotEmpty()
  @Transform(({ value }) => +value)
  @IsNumber()
  price: number; // 产品价格

  @IsNotEmpty()
  @Transform(({ value }) => +value)
  @IsNumber()
  cost: number; // 产品成本

  @IsArray()
  @ArrayMinSize(1) // 可选：验证数组至少有一个元素
  @ArrayMaxSize(8) // 可选：验证数组最多有八个元素
  @ValidateNested({ each: true }) // 递归验证数组中的每个元素
  @Type(() => ImageClassDto) // 指定数组元素的类型
  images: ImageClassDto[]; // 存储为 ImageDto 数组
}

export class UpdateProductParamsDto implements ProductFieldImplementsTypedef {
  @IsString()
  _id: string;

  @IsString()
  code: string; // 产品编号

  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  categoryId: string; // 产品分类ID

  @IsOptional()
  @IsString()
  unit: string; // 单位

  @IsOptional()
  @IsString()
  desc: string; // 产品描述

  @IsOptional()
  @IsBoolean()
  isPurchase: boolean; // 是否从供应商采购

  @IsOptional()
  @IsString()
  purchaseSupplier?: string; // 供应商Id

  @IsOptional()
  @IsBoolean()
  isSale: boolean; // 是否促销

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  stock: number; // 库存数量

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  stockWarning: number; // 库存预警数量

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  price: number; // 产品价格

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  cost: number; // 产品成本

  @IsArray()
  @ArrayMinSize(1) // 可选：验证数组至少有一个元素
  @ArrayMaxSize(8) // 可选：验证数组最多有八个元素
  @ValidateNested({ each: true }) // 递归验证数组中的每个元素
  @Type(() => ImageClassDto) // 指定数组元素的类型
  images: ImageClassDto[]; // 存储为 ImageDto 数组
}

export class DeleteProductParamsDto {
  @IsString()
  _id: string;
}
