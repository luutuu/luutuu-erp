import { IsBoolean, IsNotEmpty, IsNumber } from 'class-validator';
import { MenuSchemaNamespace } from './menu.schema';
import { Types as MongooseTypes } from 'mongoose';
import { TenantPlanTypeEnum } from 'src/tenant/tenant.schema';

export const MENU_SCHEMA_COLLECTION_NAME = 'menus';
export const MENU_ROOT_ID = '0';

export class MenuAddParamsDto implements Partial<MenuSchemaNamespace.Data> {
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  pid: string;

  @IsNotEmpty()
  value: string;

  @IsNotEmpty()
  planAble: TenantPlanTypeEnum;

  icon?: string;

  @IsNotEmpty()
  @IsNumber()
  index: number;

  @IsNotEmpty()
  @IsBoolean()
  enable: boolean;
}

export class MenuUpdateParamsDto implements Partial<MenuSchemaNamespace.Data> {
  @IsNotEmpty()
  _id: MongooseTypes.ObjectId;

  @IsNotEmpty()
  pid: string;

  name?: string;

  value?: string;

  icon?: string;

  index?: number;

  @IsBoolean()
  enable?: boolean;
}

export class MenuRemoveParamsDto implements Partial<MenuSchemaNamespace.Data> {
  @IsNotEmpty()
  _id: MongooseTypes.ObjectId;

  updateUser?: MongooseTypes.ObjectId;
}

export class GetMenuParamsDto {
  pid?: string;
  name?: string;
  value?: string;
}

export type MenuLists = MenuSchemaNamespace.DataObject & {
  children: MenuLists[];
};
