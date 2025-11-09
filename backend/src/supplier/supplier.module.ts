import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SupplierController } from './supplier.controller';
import { SupplierService } from './supplier.service';
import { SupplierSchemaNamespace } from './supplier.schema';
import { AuthMiddleware } from 'src/auth/auth.middleware';
import { ProjectMiddleware } from 'src/setting/project/project.middleware';
import { AuthService } from 'src/auth/auth.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: SupplierSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: SupplierSchemaNamespace.Schema,
      },
    ]),
  ],
  controllers: [SupplierController],
  providers: [SupplierService, AuthService],
})
export class SupplierModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware, ProjectMiddleware).forRoutes({ path: '/supplier/*splat', method: RequestMethod.ALL });
  }
}
