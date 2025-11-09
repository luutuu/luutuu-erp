import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { TenantController } from './tenant.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { TenantSchemaNamespace } from './tenant.schema';
import { AuthService } from 'src/auth/auth.service';
import { AuthMiddleware } from 'src/auth/auth.middleware';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TenantSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: TenantSchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [TenantService, AuthService],
  controllers: [TenantController],
})
export class TenantModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: '/tenant/*splat', method: RequestMethod.ALL });
  }
}
