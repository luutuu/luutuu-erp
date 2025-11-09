import { Module } from '@nestjs/common';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { RoleSchemaNamespace } from './role.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { UserSchemaNamespace } from '../../user/user.schema';
import { ROLE_SCHEMA_COLLECTION_NAME } from './role.interface';
import { USER_SCHEMA_COLLECTION_NAME } from '../../user/user.interface';
import { OrgSchemaNamespace } from '../org/org.schema';
import { UserService } from '../../user/user.service';
import { OrgService } from '../org/org.service';
import { ORG_SCHEMA_COLLECTION_NAME } from '../org/org.interface';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ROLE_SCHEMA_COLLECTION_NAME,
        schema: RoleSchemaNamespace.Schema,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: USER_SCHEMA_COLLECTION_NAME,
        schema: UserSchemaNamespace.Schema,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: ORG_SCHEMA_COLLECTION_NAME,
        schema: OrgSchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [RoleService, UserService, OrgService],
  controllers: [RoleController],
})
export class RoleModule {}
