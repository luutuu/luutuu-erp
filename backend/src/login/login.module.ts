import { Module } from '@nestjs/common';
import { LoginController } from './login.controller';
import { LoginService } from './login.service';
import { AuthService } from 'src/auth/auth.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UserSchemaNamespace } from 'src/user/user.schema';
import { UserService } from 'src/user/user.service';
import { TenantSchemaNamespace } from 'src/tenant/tenant.schema';
import { TenantService } from 'src/tenant/tenant.service';
import { OrgSchemaNamespace } from 'src/setting/org/org.schema';
import { OrgService } from 'src/setting/org/org.service';
import { RoleSchemaNamespace } from 'src/setting/role/role.schema';
import { RoleService } from 'src/setting/role/role.service';
import { SettingSchemaNamespace, SettingCategorySchemaNamespace } from 'src/setting/setting.schema';
import { SettingService } from 'src/setting/setting.service';
import { PROJECT_SCHEMA_COLLECTION_NAME } from 'src/setting/project/project.interface';
import { ProjectSchemaNamespace } from 'src/setting/project/project.schema';
import { ProjectService } from 'src/setting/project/project.service';
import { CaptchaService } from 'src/captcha/captcha.service';
import { SmsService } from 'src/sms/sms.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TenantSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: TenantSchemaNamespace.Schema,
      },
      {
        name: OrgSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: OrgSchemaNamespace.Schema,
      },
      {
        name: RoleSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: RoleSchemaNamespace.Schema,
      },
      {
        name: UserSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: UserSchemaNamespace.Schema,
      },
      {
        name: SettingSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: SettingSchemaNamespace.Schema,
      },
      {
        name: SettingCategorySchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: SettingCategorySchemaNamespace.Schema,
      },
      {
        name: PROJECT_SCHEMA_COLLECTION_NAME,
        schema: ProjectSchemaNamespace.Schema,
      },
    ]),
  ],
  controllers: [LoginController],
  providers: [
    LoginService,
    AuthService,
    UserService,
    TenantService,
    OrgService,
    RoleService,
    SettingService,
    ProjectService,
    CaptchaService,
    SmsService,
  ],
  exports: [LoginService],
})
export class LoginModule {}
