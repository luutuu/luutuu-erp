import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { SettingCategorySchemaNamespace, SettingSchemaNamespace } from './setting.schema';
import { Transform } from 'class-transformer';

export const SETTING_ROUTER_PREFIX = 'setting'; // 模块路由前缀
export const SETTING_CATEGORIES_SCHEMA_COLLECTION_NAME = 'settings_categories'; // collection名称
export const SETTING_SCHEMA_COLLECTION_NAME = 'settings'; // collection名称

export enum SettingValueTypeEnum {
  STRING,
  NUMBER,
  BOOLEAN,
  DATE,
  OBJECT,
  ARRAY,
}

export type SettingFieldImplementsTypedef = Partial<InterfaceSchemaFieldImplements<SettingSchemaNamespace.Meta>>;

export class GetSettingItemByKeyParamsDto {
  @IsString()
  key: string;
}

export class ReadSettingParamsDto implements SettingFieldImplementsTypedef {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  key?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageNo?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  pageSize?: number;
}

export class AddSettingParamsDto implements SettingFieldImplementsTypedef {
  tenantId: string;
  createUser: string;
  updateUser: string;
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  key: string;

  @IsNotEmpty()
  @IsString()
  value: string;

  @IsNotEmpty()
  @IsEnum(SettingValueTypeEnum, { each: true })
  type: SettingValueTypeEnum;

  @IsNotEmpty()
  @IsString()
  desc: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsNotEmpty()
  @IsBoolean()
  enable: boolean;
}

export class UpdateSettingParamsDto extends AddSettingParamsDto {
  @IsString()
  @IsNotEmpty()
  _id: string;
}

export type SettingCategoryFieldImplementsTypedef = Partial<
  InterfaceSchemaFieldImplements<SettingCategorySchemaNamespace.Meta>
>;

export class AddSettingCategoryParamsDto implements SettingCategoryFieldImplementsTypedef {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  index: number;
}

export class UpdateSettingCategoryParamsDto
  extends AddSettingCategoryParamsDto
  implements SettingCategoryFieldImplementsTypedef
{
  @IsString()
  @IsNotEmpty()
  _id: string;
}

export class SettingItemDeleteParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}
