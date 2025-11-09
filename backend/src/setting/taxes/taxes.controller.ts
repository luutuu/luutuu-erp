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
} from '@nestjs/common';
import { TaxesService } from './taxes.service';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { ProjectMiddlewareRequest } from 'src/setting/project/project.interface';
import {
  ListTaxesParamsDto,
  QueryByIdsParamsDto,
  AddTaxesParamsDto,
  UpdateTaxesParamsDto,
  DeleteTaxesParamsDto,
} from './taxes.interface';
import { TaxesSchemaNamespace } from './taxes.schema';
import { Types as MongooseTypes } from 'mongoose';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('taxes')
export class TaxesController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly taxesService: TaxesService
  ) {}

  @Get('list')
  async list(
    @Query() params: ListTaxesParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<TaxesSchemaNamespace.Data[]>> {
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.taxesService.list(
        {
          enable: params.enable,
          name: params.name,
          deleteFlag: false,
          isDefault: params.isDefault,
          tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
        },
        {
          pageNo: params.pageNo,
          pageSize: params.pageSize,
        }
      ),
    };
  }

  @Get('queryByIds')
  async queryByIds(
    @Query() params: QueryByIdsParamsDto
  ): Promise<ResponseConvention<TaxesSchemaNamespace.DataObject[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.taxesService.queryByIds(params._ids.split(',')),
    };
  }

  @Post('add')
  async create(
    @Body() params: AddTaxesParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<TaxesSchemaNamespace.DataObject>> {
    if (params.isDefault) {
      await this.taxesService.resetDefault({
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      });
    }
    const result = await this.taxesService.create({
      name: params.name,
      desc: params.desc,
      value: params.value,
      enable: params.enable,
      isDefault: params.isDefault,
      createUser: new MongooseTypes.ObjectId(req._user._id),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });

    this.logger.info(`User ${req._user._id} add taxes: ${result._id}`);
    return {
      data: result,
      message: 'success',
      success: true,
      code: HttpStatus.OK,
    };
  }

  @Put('update')
  async update(
    @Body() params: UpdateTaxesParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<TaxesSchemaNamespace.Data>> {
    if (params.isDefault) {
      await this.taxesService.resetDefault({
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      });
    }
    const result = await this.taxesService.update(params._id, {
      name: params.name,
      desc: params.desc,
      enable: params.enable,
      value: params.value,
      isDefault: params.isDefault,
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    });
    if (!result) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} update taxes: ${result._id}`);
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }

  @Delete('delete')
  async delete(
    @Query() params: DeleteTaxesParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<TaxesSchemaNamespace.Data>> {
    const result = await this.taxesService.delete(params._id, req._user);
    if (!result) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} delete taxes: ${result._id}`);
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }
}
