import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import { OrgService } from './org.service';
import {
  AddOrganizationParamsDto,
  OrgDeleteParamsDto,
  OrgTreeDataType,
  ReadOrgParamsDto,
  UpdateOrganizationParamsDto,
} from './org.interface';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { Types as MongooseTypes } from 'mongoose';
import { OrgSchemaNamespace } from './org.schema';
import { UserService } from 'src/user/user.service';

@Controller('org')
export class OrgController {
  constructor(
    private readonly orgService: OrgService,
    private readonly userService: UserService,
  ) {}

  @Get('read')
  async onReadOrg(
    @Query() params: ReadOrgParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<ResponseConvention<OrgTreeDataType[]>> {
    const data = await this.orgService.read(params, req._user);
    if (!data)
      throw new HttpException('User org not found.', HttpStatus.BAD_REQUEST);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data,
    };
  }

  @Post('add')
  async onAddOrganization(
    @Body() params: AddOrganizationParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<ResponseConvention<OrgSchemaNamespace.Data>> {
    const orgItem = await this.orgService.insert({
      name: params.name,
      pid: new MongooseTypes.ObjectId(params.pid),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      createUser: new MongooseTypes.ObjectId(req._user._id),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      roles: params.roles.map((item) => new MongooseTypes.ObjectId(item)),
    });
    if (!orgItem)
      throw new HttpException('Org not found.', HttpStatus.BAD_REQUEST);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: orgItem,
    };
  }

  @Post('update')
  async onUpdate(
    @Body() params: UpdateOrganizationParamsDto,
    @Request() req: AuthMiddlewareRequest,
  ): Promise<ResponseConvention<OrgSchemaNamespace.Data | null>> {
    const updateLeafParams = {
      name: params.name,
      pid: new MongooseTypes.ObjectId(params.pid),
      roles: params.roles.map((item) => new MongooseTypes.ObjectId(item)),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    };
    const updateRootParams = {
      name: params.name,
      roles: params.roles.map((item) => new MongooseTypes.ObjectId(item)),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    };
    const orgItem = await this.orgService.update(
      params._id,
      // 更新根节点时，不能修改其pid
      req._user.tenantId === params.pid ? updateRootParams : updateLeafParams,
    );
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: orgItem,
    };
  }

  @Delete('delete')
  async onDeleteUser(
    @Request() req: AuthMiddlewareRequest,
    @Query() params: OrgDeleteParamsDto,
  ): Promise<ResponseConvention<OrgSchemaNamespace.DataObject>> {
    const orgChildren = await this.orgService.queryByPid(params._id);
    if (orgChildren && orgChildren.length > 0) {
      throw new HttpException('请先删除子部门。', HttpStatus.BAD_REQUEST);
    }
    const userChildren = await this.userService.findByOrgId(params._id);
    if (userChildren && userChildren.length > 0) {
      throw new HttpException('请先删除组织下的人员。', HttpStatus.BAD_REQUEST);
    }
    const removeItem = await this.orgService.delete(params._id, req._user);
    if (!removeItem) throw new HttpException('未找到用户', HttpStatus.NOT_FOUND);
    return {
      code: HttpStatus.OK,
      data: removeItem.toObject(),
      message: 'success',
      success: true,
    };
  }
}
