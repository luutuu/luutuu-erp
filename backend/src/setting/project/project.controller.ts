import {
  Body,
  Controller,
  Delete,
  forwardRef,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import {
  AddProjectParamsDto,
  ListProjectParamsDto,
  PermissionType,
  ProjectDeleteParamsDto,
  UpdateProjectParamsDto,
} from './project.interface';
import { ProjectSchemaNamespace } from './project.schema';
import { Types as MongooseTypes } from 'mongoose';
import { OrgService } from '../org/org.service';

@Controller('project')
export class ProjectController {
  constructor(
    private readonly projectService: ProjectService,
    @Inject(forwardRef(() => OrgService))
    private readonly orgService: OrgService
  ) {}

  @Get('listByUser')
  async listByUser(
    @Req() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<ProjectSchemaNamespace.Data[]>> {
    const orgPath = await this.orgService.getOrgPathByPid(
      req._user.orgId,
      req._user.tenantId
    );
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.projectService.listByUserAndOrgs(req._user, orgPath.split('|')),
    };
  }

  @Get('list')
  async list(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: ListProjectParamsDto
  ): Promise<Pagination.PaginationResponseTypedef<ProjectSchemaNamespace.Data[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.projectService.list(
        {
          pageNo: params.pageNo ?? 1,
          pageSize: params.pageSize ?? 10,
        },
        {
          name: params.name,
          tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
        }
      ),
    };
  }

  @Post('add')
  async add(
    @Body() params: AddProjectParamsDto,
    @Req() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<ProjectSchemaNamespace.Data>> {
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: await this.projectService.insert({
        name: params.name,
        index: params.index,
        enable: params.enable,
        permissions: params.permissions?.map((item) => {
          return item.type === PermissionType.ORG
            ? {
                type: PermissionType.ORG,
                orgId: new MongooseTypes.ObjectId(item.orgId),
              }
            : {
                type: PermissionType.USER,
                userId: new MongooseTypes.ObjectId(item.userId),
              };
        }),
        createUser: new MongooseTypes.ObjectId(req._user._id),
        updateUser: new MongooseTypes.ObjectId(req._user._id),
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      }),
    };
  }

  @Put('update')
  async update(
    @Body() params: UpdateProjectParamsDto,
    @Req() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<ProjectSchemaNamespace.Data>> {
    const targetItem = await this.projectService.findById(params._id);
    if (!targetItem) throw new HttpException('Project not found', HttpStatus.NOT_FOUND);
    if (targetItem.name === 'Main') {
      throw new HttpException('Main项目无法删除或修改', HttpStatus.BAD_REQUEST);
    }
    const target = await this.projectService.update(params._id, {
      name: params.name,
      index: params.index,
      enable: params.enable,
      permissions: params.permissions?.map((item) => {
        return item.type === PermissionType.ORG
          ? {
              type: PermissionType.ORG,
              orgId: new MongooseTypes.ObjectId(item.orgId),
            }
          : {
              type: PermissionType.USER,
              userId: new MongooseTypes.ObjectId(item.userId),
            };
      }),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    });
    if (!target) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: target,
    };
  }

  @Delete('delete')
  async delete(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: ProjectDeleteParamsDto
  ): Promise<ResponseConvention<ProjectSchemaNamespace.Data>> {
    // TODO 删除前需要确认所在项目下没有数据
    const targetItem = await this.projectService.findById(params._id);
    if (!targetItem) throw new HttpException('Project not found', HttpStatus.NOT_FOUND);
    if (targetItem.name === 'Main') {
      throw new HttpException('Main项目无法删除或修改', HttpStatus.BAD_REQUEST);
    }
    const target = await this.projectService.delete(params._id, req._user);
    if (!target) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: target,
    };
  }
}
