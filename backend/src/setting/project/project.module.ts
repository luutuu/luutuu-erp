import { Module } from '@nestjs/common';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';
import { MongooseModule } from '@nestjs/mongoose';
import { PROJECT_SCHEMA_COLLECTION_NAME } from './project.interface';
import { ProjectSchemaNamespace } from './project.schema';
import { OrgSchemaNamespace } from '../org/org.schema';
import { OrgService } from '../org/org.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PROJECT_SCHEMA_COLLECTION_NAME,
        schema: ProjectSchemaNamespace.Schema,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: OrgSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: OrgSchemaNamespace.Schema,
      },
    ]),
  ],
  controllers: [ProjectController],
  providers: [ProjectService, OrgService],
})
export class ProjectModule {}
