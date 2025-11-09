import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { SettingService } from './setting.service';
import { SettingController } from './setting.controller';
import { MenuModule } from './menu/menu.module';
import { RouterModule } from '@nestjs/core';
import { AuthMiddleware } from 'src/auth/auth.middleware';
import { AuthService } from 'src/auth/auth.service';
import { RoleModule } from './role/role.module';
import { OrgModule } from './org/org.module';
import { MongooseModule } from '@nestjs/mongoose';
import { SettingCategorySchemaNamespace, SettingSchemaNamespace } from './setting.schema';
import { ProjectModule } from './project/project.module';
import { SETTING_ROUTER_PREFIX } from './setting.interface';
import { OssModule } from './oss/oss.module';
import { TaxesModule } from './taxes/taxes.module';
import { PaymodeModule } from './paymode/paymode.module';

@Module({
  imports: [
    MenuModule,
    RoleModule,
    OrgModule,
    ProjectModule,
    OssModule,
    TaxesModule,
    PaymodeModule,
    RouterModule.register([
      {
        path: SETTING_ROUTER_PREFIX,
        module: MenuModule,
      },
      {
        path: SETTING_ROUTER_PREFIX,
        module: RoleModule,
      },
      {
        path: SETTING_ROUTER_PREFIX,
        module: OrgModule,
      },
      {
        path: SETTING_ROUTER_PREFIX,
        module: ProjectModule,
      },
      {
        path: SETTING_ROUTER_PREFIX,
        module: OssModule,
      },
      {
        path: SETTING_ROUTER_PREFIX,
        module: TaxesModule,
      },
      {
        path: SETTING_ROUTER_PREFIX,
        module: PaymodeModule,
      },
    ]),
    MongooseModule.forFeature([
      {
        name: SettingSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: SettingSchemaNamespace.Schema,
      },
      {
        name: SettingCategorySchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: SettingCategorySchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [SettingService, AuthService],
  controllers: [SettingController],
})
export class SettingModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes({ path: '/setting/*splat', method: RequestMethod.ALL });
  }
}
