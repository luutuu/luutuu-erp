import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { LoginParamsDto, RegisterParamsDto, UserSessionData } from './login.interface';
import { UserSchemaNamespace } from 'src/user/user.schema';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { UserRole } from 'src/user/user.interface';
import { OrgService } from 'src/setting/org/org.service';
import { TenantService } from 'src/tenant/tenant.service';
import { UserService } from 'src/user/user.service';
import { RoleService } from 'src/setting/role/role.service';
import { MENU_ROOT_ID } from 'src/setting/menu/menu.interface';
import { SettingService } from 'src/setting/setting.service';
import { SettingValueTypeEnum } from 'src/setting/setting.interface';
import { ProjectService } from 'src/setting/project/project.service';
import { PermissionType } from 'src/setting/project/project.interface';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from 'src/auth/auth.service';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

export const LoginCachePrefix = 'USER_SESSION';
@Injectable()
export class LoginService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    @Inject(CACHE_MANAGER)
    private cacheManager: CacheManager,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => TenantService))
    private readonly tenantService: TenantService,
    @Inject(forwardRef(() => OrgService))
    private readonly orgService: OrgService,
    @Inject(forwardRef(() => RoleService))
    private readonly roleService: RoleService,
    @Inject(forwardRef(() => SettingService))
    private readonly settingService: SettingService,
    @Inject(forwardRef(() => ProjectService))
    private readonly projectService: ProjectService,
    private jwtService: JwtService,
    private readonly authService: AuthService
  ) {}

  // 登录验证
  async verifyUserLogin(
    userInfo: UserSchemaNamespace.Data,
    loginParams: LoginParamsDto
  ): Promise<UserSessionData | undefined> {
    const isValid = this.authService.validatePassword(loginParams.password, userInfo.salt, userInfo.password);

    if (!isValid) return undefined;
    const token = this.authService.generateJWToken(userInfo._id.toString(), loginParams.remember);
    const sessionData: UserSessionData = {
      token,
      _id: userInfo._id.toString(),
      phone: userInfo.phone,
      name: userInfo.name,
      roles: userInfo.roles?.map((item) => item.toString()) || [],
      tenantId: userInfo.tenantId?.toString() || '',
      orgId: userInfo.orgId?.toString() || '',
      remember: loginParams.remember,
    };
    if (userInfo.isRoot) {
      sessionData.isRoot = userInfo.isRoot;
    }
    await this.authService.addUserLoginSession(userInfo._id.toString(), sessionData);
    this.logger.info(`On user ${loginParams.phone} login, update user session success!`);
    return sessionData;
  }

  async addedUserRegistrationLogic(user: UserSchemaNamespace.Data, registerParams: RegisterParamsDto) {
    const password = this.authService.generatePassword(registerParams.password);
    const userInsertResult = await this.userService.update(user._id.toString(), {
      name: registerParams.name,
      password: password.password,
      salt: password.salt,
      isRegister: true,
    });
    return {
      name: registerParams.name,
      phone: registerParams.phone,
      id: userInsertResult?._id.toString() || '',
    };
  }

  async userNormalRegistrationLogic(registerParams: RegisterParamsDto) {
    const password = this.authService.generatePassword(registerParams.password);
    const userInsertResult = await this.userService.insert({
      name: registerParams.name,
      phone: registerParams.phone,
      isRoot: !!registerParams.isRoot,
      password: password.password,
      salt: password.salt,
      isRegister: true,
    });
    const tenantItem = await this.tenantService.registerTenantByUser(userInsertResult.toObject());
    const roleItem = await this.roleService.insert({
      name: UserRole.ADMIN,
      desc: UserRole.ADMIN,
      permission: [MENU_ROOT_ID],
      tenantId: tenantItem._id,
      createUser: userInsertResult._id,
      updateUser: userInsertResult._id,
    });
    const orgItem = await this.orgService.insert({
      name: userInsertResult.name,
      pid: tenantItem._id,
      tenantId: tenantItem._id,
      createUser: userInsertResult._id,
      updateUser: userInsertResult._id,
      roles: [roleItem._id],
    });
    await this.userService.update(userInsertResult._id.toString(), {
      tenantId: tenantItem._id,
      orgId: orgItem._id,
      roles: [roleItem._id],
    });
    await this.settingService.addSetting({
      name: '公司名称',
      key: 'companyName',
      value: userInsertResult.name,
      type: SettingValueTypeEnum.STRING,
      desc: '公司名称',
      tenantId: tenantItem._id,
      createUser: userInsertResult._id,
      updateUser: userInsertResult._id,
    });
    await this.projectService.insert({
      name: 'Main',
      index: 0,
      tenantId: tenantItem._id,
      createUser: userInsertResult._id,
      updateUser: userInsertResult._id,
      permissions: [
        {
          type: PermissionType.ORG,
          orgId: orgItem._id,
        },
      ],
    });
    return {
      name: registerParams.name,
      phone: registerParams.phone,
      id: userInsertResult._id.toString(),
    };
  }
}
