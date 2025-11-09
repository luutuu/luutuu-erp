import {
  Body,
  Controller,
  forwardRef,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import {
  GetMenuParamsDto,
  MenuAddParamsDto,
  MenuLists,
  MenuRemoveParamsDto,
  MenuUpdateParamsDto,
} from './menu.interface';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { MenuSchemaNamespace } from './menu.schema';
import { Types as MongooseTypes } from 'mongoose';
import { TenantService } from 'src/tenant/tenant.service';
import { OrgService } from '../org/org.service';
import { RoleService } from '../role/role.service';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('menu')
export class MenuController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly menuService: MenuService,

    @Inject(forwardRef(() => TenantService))
    private readonly tenantService: TenantService,

    @Inject(forwardRef(() => OrgService))
    private readonly orgService: OrgService,

    @Inject(forwardRef(() => RoleService))
    private readonly roleService: RoleService
  ) {}

  @Post('addSystemMenu')
  async onAddSystemMenu(
    @Body() params: MenuAddParamsDto,
    @Request() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<MenuSchemaNamespace.Data>> {
    const userObjectId = new MongooseTypes.ObjectId(req._user._id);
    return {
      code: HttpStatus.OK,
      data: await this.menuService.insert({
        ...params,
        createUser: userObjectId,
        updateUser: userObjectId,
      }),
      message: 'success',
      success: true,
    };
  }

  @Post('updateSystemMenu')
  async onUpdateSystemMenu(
    @Body() params: MenuUpdateParamsDto,
    @Request() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<MenuSchemaNamespace.Data | null>> {
    const userObjectId = new MongooseTypes.ObjectId(req._user._id);
    return {
      code: HttpStatus.OK,
      data: await this.menuService.update({
        ...params,
        updateUser: userObjectId,
      }),
      message: 'success',
      success: true,
    };
  }

  @Post('removeSystemMenu')
  async onRemoveSystemMenu(
    @Body() params: MenuRemoveParamsDto,
    @Request() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<boolean>> {
    const removeItem = await this.menuService.remove(params, req._user);
    return {
      code: HttpStatus.OK,
      data: !!removeItem,
      message: 'success',
      success: true,
    };
  }

  @Get('systemMenu')
  async onGetSystemMenu(@Query() params: GetMenuParamsDto): Promise<ResponseConvention<MenuLists[]>> {
    if (params.name || params.value) {
      const conditions = {};
      if (params.name) conditions['name'] = new RegExp(params.name, 'i');
      if (params.value) conditions['value'] = new RegExp(params.value, 'i');
      return {
        code: HttpStatus.OK,
        success: true,
        message: 'success',
        data: await this.menuService.recursionSearchMenuByCondition(conditions),
      };
    } else {
      return {
        code: HttpStatus.OK,
        success: true,
        message: 'success',
        data: await this.menuService.recursionSearchMenuById(params.pid || '0'),
      };
    }
  }

  @Get('userMenu')
  async userMenu(@Request() req: AuthMiddlewareRequest): Promise<ResponseConvention<MenuLists[]>> {
    const tenantInfo = await this.tenantService.queryById(req._user.tenantId);
    const orgInfo = await this.orgService.queryById(req._user.orgId);
    if (!tenantInfo) throw new HttpException('租户不存在', HttpStatus.BAD_REQUEST);
    if (!orgInfo) throw new HttpException('组织不存在', HttpStatus.BAD_REQUEST);
    const userRoles = new Set([...req._user.roles, ...orgInfo.roles.map((item) => item.toString())]);

    if (!userRoles.size) {
      throw new HttpException('用户没有角色', HttpStatus.BAD_REQUEST);
    }

    const permissions = (await this.roleService.queryRoleByIds(Array.from(userRoles)))
      .map((item) => item.permission)
      .flat();

    const userMenus: MenuLists[][] = [];

    if (permissions.includes('0')) {
      userMenus.push(await this.menuService.recursionQueryUserMenuById('0', tenantInfo));
    } else {
      for (const permission of permissions) {
        userMenus.push(await this.menuService.recursionQueryUserMenuById(permission, tenantInfo));
      }
    }

    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: this.menuService.menuTreeMerge(userMenus),
    };
  }

  @Get('removeAllMenuSession')
  async removeAllMenuSession(@Request() req: AuthMiddlewareRequest): Promise<ResponseConvention<boolean>> {
    this.logger.warn(`removeAllMenuSession: ${req._user._id}`);
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: await this.menuService.removeAllMenuSession(),
    };
  }
}
