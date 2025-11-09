import { Body, Controller, Delete, Get, HttpException, HttpStatus, Inject, Post, Query, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { AuthMiddlewareRequest } from '../auth/auth.interface';
import { AddUserParamsDto, ListUserParamsDto, UpdateUserParamsDto, UserDeleteParamsDto } from './user.interface';
import { UserSchemaNamespace } from './user.schema';
import { Types as MongooseTypes } from 'mongoose';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('user')
export class UserController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly userService: UserService // Replace 'any' with the actual type of your UserService
  ) {}

  @Get('list')
  async getUserList(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: ListUserParamsDto
  ): Promise<Pagination.PaginationResponseTypedef<UserSchemaNamespace.DataObject[]>> {
    const tenantId = req._user.tenantId;
    const userList = await this.userService.listUser({
      ...params,
      pageNo: params.pageNo ?? 1,
      pageSize: params.pageSize ?? 10,
      tenantId: new MongooseTypes.ObjectId(tenantId),
    });
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: userList,
    };
  }

  @Get('queryByIds')
  async queryByIds(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: { ids: string }
  ): Promise<ResponseConvention<UserSchemaNamespace.DataObject[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.userService.queryByIds(params.ids.split(','), {
        password: 0,
        salt: 0,
        roles: 0,
      }),
    };
  }

  @Post('add')
  async addUser(
    @Req() req: AuthMiddlewareRequest,
    @Body() params: AddUserParamsDto
  ): Promise<ResponseConvention<UserSchemaNamespace.DataObject>> {
    const handleUserId = new MongooseTypes.ObjectId(req._user._id);
    const user = await this.userService.findOneByPhone(params.phone);
    if (user) throw new HttpException('邮箱已存在', HttpStatus.BAD_REQUEST);
    const target = await this.userService.insert({
      name: params.name,
      phone: params.phone,
      orgId: new MongooseTypes.ObjectId(params.orgId),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      createUser: new MongooseTypes.ObjectId(handleUserId),
      roles: params.roles.map((roleId) => new MongooseTypes.ObjectId(roleId)),
    });
    this.logger.info(`User ${req._user._id} add user ${target._id} success!`);
    return {
      code: HttpStatus.OK,
      data: target.toObject(),
      message: 'success',
      success: true,
    };
  }

  @Post('update')
  async updateUser(
    @Req() req: AuthMiddlewareRequest,
    @Body() params: UpdateUserParamsDto
  ): Promise<ResponseConvention<UserSchemaNamespace.DataObject>> {
    const handleUserId = new MongooseTypes.ObjectId(req._user._id);
    const targetUpdate = await this.userService.findOneById(params._id);
    if (targetUpdate && targetUpdate.phone !== params.phone) {
      const user = await this.userService.findOneByEmail(params.phone);
      if (user) throw new HttpException('邮箱已存在', HttpStatus.BAD_REQUEST);
    }
    if (!params.enable && handleUserId.toString() === params._id) {
      throw new HttpException('不能禁用自己', HttpStatus.BAD_REQUEST);
    }
    const target = await this.userService.update(params._id, {
      name: params.name,
      phone: params.phone,
      enable: params.enable,
      orgId: new MongooseTypes.ObjectId(params.orgId),
      updateUser: new MongooseTypes.ObjectId(handleUserId),
      roles: params.roles.map((roleId) => new MongooseTypes.ObjectId(roleId)),
    });
    if (!target) throw new HttpException('未找到用户', HttpStatus.NOT_FOUND);
    return {
      code: HttpStatus.OK,
      data: target.toObject(),
      message: 'success',
      success: true,
    };
  }

  @Delete('delete')
  async onDeleteUser(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: UserDeleteParamsDto
  ): Promise<ResponseConvention<UserSchemaNamespace.DataObject>> {
    if (req._user._id === params._id) throw new HttpException('无法将自己删除！', HttpStatus.BAD_REQUEST);
    const removeItem = await this.userService.delete(params._id, req._user);
    if (!removeItem) throw new HttpException('未找到用户', HttpStatus.NOT_FOUND);
    return {
      code: HttpStatus.OK,
      data: removeItem.toObject(),
      message: 'success',
      success: true,
    };
  }
}
