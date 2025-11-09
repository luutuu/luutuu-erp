import {
  Body,
  Controller, forwardRef,
  Get,
  HttpException,
  HttpStatus, Inject,
  Param,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import {
  AddRoleParamsDto,
  ReadRoleListParamsDto,
  RemoveRoleParamsDto,
  UpdateRoleParamsDto,
} from './role.interface';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { RoleService } from './role.service';
import { Types as MongooseTypes } from 'mongoose';
import { RoleSchemaNamespace } from './role.schema';
import { OrgService } from '../org/org.service';
import { UserService } from '../../user/user.service';

@Controller('role')
export class RoleController {
  constructor(
    private readonly roleService: RoleService,

    @Inject(forwardRef(() => OrgService))
    private readonly orgService: OrgService,

    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  @Get('queryByIds')
  async queryRoleByIds(
    @Query('ids') ids: string,
  ): Promise<ResponseConvention<RoleSchemaNamespace.Data[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.roleService.queryRoleByIds(ids.split(',')),
    }
  }

  @Get('read')
  async onRead(
    @Query() params: ReadRoleListParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<Pagination.PaginationResponseTypedef<RoleSchemaNamespace.Data[]>> {
    const searchParams = {
      ...params,
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    };
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.roleService.listRole(searchParams),
    };
  }

  @Post('add')
  async onAdd(
    @Body() params: AddRoleParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<ResponseConvention<RoleSchemaNamespace.Data>> {
    const userObjectId = new MongooseTypes.ObjectId(req._user._id);
    const role = await this.roleService.insert({
      ...params,
      createUser: userObjectId,
      updateUser: userObjectId,
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });
    return {
      code: HttpStatus.OK,
      data: role,
      message: 'success',
      success: true,
    };
  }

  @Post('update')
  async onUpdate(
    @Body() params: UpdateRoleParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<ResponseConvention<RoleSchemaNamespace.Data | null>> {
    const targetId = new MongooseTypes.ObjectId(params._id);
    const role = await this.roleService.update(targetId, params, req._user);
    return {
      code: HttpStatus.OK,
      data: role,
      message: 'success',
      success: true,
    };
  }

  @Post('remove')
  async onRemove(
    @Body() params: RemoveRoleParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<ResponseConvention<boolean>> {
    const targetId = new MongooseTypes.ObjectId(params._id);
    const userId = new MongooseTypes.ObjectId(req._user._id);
    const tenantId = new MongooseTypes.ObjectId(req._user.tenantId);
    try {
      const orgCount = await this.orgService.queryOrgCountByRole(targetId, tenantId);
      const userCount = await this.userService.queryUserCountByRole(targetId, tenantId);
      if (orgCount > 0 || userCount > 0) {
        throw new Error('The role is used by the organization or user.');
      }
      const roleItem = await this.roleService.remove(
        targetId,
        userId
      );
      if (!roleItem) throw new Error('The role is not found.');
      return {
        code: HttpStatus.OK,
        data: true,
        message: 'success',
        success: true,
      };
    } catch (e: unknown) {
      throw new HttpException(
        e &&
        typeof e === 'object' &&
        'message' in e &&
        typeof e['message'] === 'string'
          ? e['message']
          : 'BAD_REQUEST',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
