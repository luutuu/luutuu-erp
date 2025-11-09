import { IsArray, IsNotEmpty, IsString } from 'class-validator';
import { OrgSchemaNamespace } from './org.schema';

export const ORG_SCHEMA_COLLECTION_NAME = 'orgs';

export class ReadOrgParamsDto {}

export type OrgTreeDataType = OrgSchemaNamespace.DataObject & {
  children?: OrgSchemaNamespace.Data[];
  key: string;
  title: string;
};

export class AddOrganizationParamsDto
  implements Omit<Partial<OrgSchemaNamespace.Data>, 'pid'|'roles'>
{
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  pid: string;

  @IsNotEmpty()
  @IsArray()
  roles: string[];
}

export class UpdateOrganizationParamsDto implements Omit<Partial<OrgSchemaNamespace.Data>, 'pid'|'_id'|'roles'> {
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  pid: string;

  @IsNotEmpty()
  roles: string[];

  @IsNotEmpty()
  _id: string;
}

export class OrgDeleteParamsDto {
  @IsNotEmpty()
  @IsString()
  _id: string;
}
