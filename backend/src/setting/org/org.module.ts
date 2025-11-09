import { Module } from '@nestjs/common';
import { OrgService } from './org.service';
import { OrgController } from './org.controller';
import { OrgSchemaNamespace } from './org.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { UserService } from 'src/user/user.service';
import { UserSchemaNamespace } from 'src/user/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: OrgSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: OrgSchemaNamespace.Schema,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: UserSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: UserSchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [OrgService, UserService],
  controllers: [OrgController],
})
export class OrgModule {}
