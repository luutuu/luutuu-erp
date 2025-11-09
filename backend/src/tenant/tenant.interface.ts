import { IsNotEmpty, IsString } from 'class-validator';
import { TenantPlanTypeEnum, TenantSchemaNamespace } from './tenant.schema';

export const TENANT_SCHEMA_COLLECTION_NAME = 'tenants'; // collection名称

export class TenantAddParamsDto {
  @IsNotEmpty()
  name: string;
}

export class ListTenantParamsDto implements Pagination.SearchParams {
  name?: string;
  pageNo: number;
  pageSize: number;
}

export class UpdateTenantParamsDto
  implements Partial<TenantSchemaNamespace.Meta>
{
  @IsNotEmpty()
  @IsString()
  _id: string;

  plan?: TenantPlanTypeEnum;

  name?: string;
}
