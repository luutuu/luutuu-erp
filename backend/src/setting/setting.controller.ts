import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Post,
  Put,
  Query,
  Req,
  Request,
} from '@nestjs/common';
import { SettingService } from './setting.service';
import {
  AddSettingCategoryParamsDto,
  AddSettingParamsDto,
  GetSettingItemByKeyParamsDto,
  ReadSettingParamsDto,
  SETTING_ROUTER_PREFIX,
  SettingItemDeleteParamsDto,
  UpdateSettingCategoryParamsDto,
  UpdateSettingParamsDto,
} from './setting.interface';
import { SettingCategorySchemaNamespace, SettingSchemaNamespace } from './setting.schema';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { Types as MongooseTypes } from 'mongoose';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller(SETTING_ROUTER_PREFIX)
export class SettingController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly settingService: SettingService
  ) {}

  @Get('getItemByKey')
  async getItemByKey(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: GetSettingItemByKeyParamsDto
  ): Promise<ResponseConvention<SettingSchemaNamespace.DataObject | null>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.settingService.getSettingItemByKey({
        key: params.key,
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      }),
    };
  }

  @Get('list')
  async listSetting(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: ReadSettingParamsDto
  ): Promise<Pagination.PaginationResponseTypedef<SettingSchemaNamespace.Data[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.settingService.listSetting(
        {
          pageNo: params.pageNo ?? 1,
          pageSize: params.pageSize ?? 10,
        },
        {
          key: params.key,
          name: params.name,
          categoryId: params.categoryId ? new MongooseTypes.ObjectId(params.categoryId) : undefined,
          tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
        }
      ),
    };
  }

  @Get('listCategory')
  async listCategory(
    @Req() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<SettingCategorySchemaNamespace.Data[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.settingService.listCategory(new MongooseTypes.ObjectId(req._user.tenantId)),
    };
  }

  @Post('add')
  async addSetting(
    @Body() params: AddSettingParamsDto,
    @Request() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<SettingSchemaNamespace.Data>> {
    const handleUser = req._user;
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: await this.settingService.addSetting({
        ...params,
        categoryId:
          params.categoryId && params.categoryId !== 'all' ? new MongooseTypes.ObjectId(params.categoryId) : undefined,
        tenantId: new MongooseTypes.ObjectId(handleUser.tenantId),
        createUser: new MongooseTypes.ObjectId(handleUser._id),
        updateUser: new MongooseTypes.ObjectId(handleUser._id),
      }),
    };
  }

  @Put('update')
  async update(
    @Body() params: UpdateSettingParamsDto,
    @Request() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<SettingSchemaNamespace.Data>> {
    const handleUser = req._user;
    const updateTarget = await this.settingService.updateSetting(params._id, {
      name: params.name,
      desc: params.desc,
      value: params.value,
      type: params.type,
      key: params.key,
      enable: params.enable,
      updateUser: new MongooseTypes.ObjectId(handleUser._id),
      categoryId:
        params.categoryId && params.categoryId !== 'all' ? new MongooseTypes.ObjectId(params.categoryId) : undefined,
    });
    if (!updateTarget) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: updateTarget,
    };
  }

  @Delete('delete')
  async onSettingDelete(
    @Request() req: AuthMiddlewareRequest,
    @Query() params: SettingItemDeleteParamsDto
  ): Promise<ResponseConvention<SettingSchemaNamespace.DataObject>> {
    this.logger.info(`User ${req._user._id} delete setting ${params._id}`);
    const target = await this.settingService.removeSetting(params._id, req._user);
    if (!target) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: target.toObject(),
    };
  }

  @Post('addCategory')
  async addCategory(
    @Body() params: AddSettingCategoryParamsDto,
    @Request() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<SettingCategorySchemaNamespace.Data>> {
    const handleUser = req._user;
    const addTarget = await this.settingService.insertCategory({
      name: params.name,
      index: params.index,
      tenantId: new MongooseTypes.ObjectId(handleUser.tenantId),
      createUser: new MongooseTypes.ObjectId(handleUser._id),
      updateUser: new MongooseTypes.ObjectId(handleUser._id),
    });
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: addTarget,
    };
  }

  @Put('updateCategory')
  async updateCategory(
    @Body() params: UpdateSettingCategoryParamsDto,
    @Request() req: AuthMiddlewareRequest
  ): Promise<ResponseConvention<SettingCategorySchemaNamespace.Data>> {
    const handleUser = req._user;
    const updateTarget = await this.settingService.updateSettingCategory(params._id, {
      name: params.name,
      index: params.index,
      updateUser: new MongooseTypes.ObjectId(handleUser._id),
    });
    if (!updateTarget) throw new HttpException('未找到', HttpStatus.NOT_FOUND);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: updateTarget,
    };
  }

  @Delete('deleteCategory')
  async onSettingCategoryDelete(
    @Request() req: AuthMiddlewareRequest,
    @Query() params: SettingItemDeleteParamsDto
  ): Promise<ResponseConvention<SettingSchemaNamespace.DataObject>> {
    this.logger.info(`User ${req._user._id} delete settingCategory ${params._id}`);
    const target = await this.settingService.removeSettingCategory(params._id, req._user);
    if (!target) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: target.toObject(),
    };
  }
}
