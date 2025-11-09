import { IsArray, IsNotEmpty, IsString } from 'class-validator';
import { RoleSchemaNamespace } from './role.schema';

export const ROLE_SCHEMA_COLLECTION_NAME = 'roles';

export class ReadRoleListParamsDto implements Pagination.SearchParams {
  name?: string;
  pageNo: number;
  pageSize: number;
}

export class AddRoleParamsDto implements Omit<RoleSchemaNamespace.Meta, 'createUser' | 'updateUser' | 'tenantId'>
{
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsArray()
  permission: string[];

  @IsNotEmpty()
  @IsString()
  desc: string;

  index?: number;
}

export class UpdateRoleParamsDto
  implements
    Omit<RoleSchemaNamespace.Meta, 'createUser' | 'updateUser' | 'tenantId'>
{
  @IsNotEmpty()
  _id: string;

  @IsString()
  name: string;

  @IsArray()
  permission: string[];

  @IsString()
  desc: string;

  enable?: boolean | undefined;

  index?: number | undefined;
}

export class RemoveRoleParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}
