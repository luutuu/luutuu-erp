import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';
import { CategorySchemaNamespace } from './category.schema';

export const CATEGORY_SCHEMA_COLLECTION_NAME = 'categories';

export type CategoryFieldImplementsTypedef = Partial<
  InterfaceSchemaFieldImplements<CategorySchemaNamespace.SchemaTypedef>
>;

export class ListCategoryParamsDto implements Partial<Pagination.SearchParams<CategoryFieldImplementsTypedef>> {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  pageNo?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  pageSize?: number;

  @IsOptional()
  @Transform(
    ({ value }) => {
      // 处理字符串 'true'/'false' 或布尔值
      if (typeof value === 'string') {
        return value.toLowerCase() === 'true';
      }
      return Boolean(value);
    },
    { toClassOnly: true }
  ) // 确保在转换为类实例时执行
  @IsBoolean() // 验证转换后的结果是布尔值
  enable?: boolean;

  @IsOptional()
  belongTo?: string | undefined;
}

export class QueryByIdsParamsDto {
  @IsString()
  _ids: string;
}

export class AddCategoryParamsDto implements CategoryFieldImplementsTypedef {
  @IsString()
  name: string;

  @IsString()
  desc: string;

  @IsBoolean()
  enable: boolean;

  @IsString()
  color: string;

  @IsString()
  belongTo: string;
}

export class UpdateUserCategoryParamsDto implements CategoryFieldImplementsTypedef {
  @IsString()
  _id: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  desc?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsBoolean()
  enable?: boolean;
}

export class DeleteUserCategoryParamsDto {
  @IsString()
  _id: string;
}
