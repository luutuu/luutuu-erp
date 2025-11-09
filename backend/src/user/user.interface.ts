import { UserSchemaNamespace } from './user.schema';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export const USER_SCHEMA_COLLECTION_NAME = 'users'; // collection名称

export enum UserRole {
  ADMIN = 'admin',
}

export class ListUserParamsDto {
  name?: string;
  phone?: string;
  pageNo?: number;
  pageSize?: number;
}

export class AddUserParamsDto
  implements Partial<{ [key in keyof UserSchemaNamespace.Data]: UserSchemaNamespace.Data[key] | any }>
{
  @IsString()
  phone: string;

  @IsString()
  name: string;

  @IsArray()
  roles: string[];

  @IsString()
  orgId: string;
}

export class UpdateUserParamsDto
  extends AddUserParamsDto
  implements Partial<{ [key in keyof UserSchemaNamespace.Data]: UserSchemaNamespace.Data[key] | any }>
{
  @IsOptional()
  @IsBoolean()
  enable?: boolean;

  @IsString()
  _id: string;
}

export class UserDeleteParamsDto
  implements Partial<{ [key in keyof UserSchemaNamespace.Data]: UserSchemaNamespace.Data[key] | any }>
{
  @IsString()
  _id: string;
}
