import { Module } from '@nestjs/common';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { MenuSchemaNamespace } from './menu.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { RoleSchemaNamespace } from '../role/role.schema';
import { RoleService } from '../role/role.service';
import { MENU_SCHEMA_COLLECTION_NAME } from './menu.interface';
import { ROLE_SCHEMA_COLLECTION_NAME } from '../role/role.interface';
import { TENANT_SCHEMA_COLLECTION_NAME } from 'src/tenant/tenant.interface';
import { TenantSchemaNamespace } from 'src/tenant/tenant.schema';
import { TenantService } from 'src/tenant/tenant.service';
import { ORG_SCHEMA_COLLECTION_NAME } from '../org/org.interface';
import { OrgSchemaNamespace } from '../org/org.schema';
import { OrgService } from '../org/org.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: MENU_SCHEMA_COLLECTION_NAME,
        schema: MenuSchemaNamespace.Schema,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: ROLE_SCHEMA_COLLECTION_NAME,
        schema: RoleSchemaNamespace.Schema,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: TENANT_SCHEMA_COLLECTION_NAME,
        schema: TenantSchemaNamespace.Schema,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: ORG_SCHEMA_COLLECTION_NAME,
        schema: OrgSchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [MenuService, RoleService, TenantService, OrgService],
  controllers: [MenuController],
})
export class MenuModule {}
