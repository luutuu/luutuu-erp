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
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { ProjectMiddlewareRequest } from '../project/project.interface';
import { QueryByIdsParamsDto } from '../taxes/taxes.interface';
import { PaymodeSchemaNamespace } from './paymode.schema';
import { PaymodeService } from './paymode.service';
import { Types as MongooseTypes } from 'mongoose';
import {
  AddPaymodeParamsDto,
  DeletePaymodeParamsDto,
  ListPaymodeParamsDto,
  UpdatePaymodeParamsDto,
} from './paymode.interface';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('paymode')
export class PaymodeController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly taxesService: PaymodeService
  ) {}

  @Get('list')
  async list(
    @Query() params: ListPaymodeParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<PaymodeSchemaNamespace.Data[]>> {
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
  ): Promise<ResponseConvention<PaymodeSchemaNamespace.DataObject[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.taxesService.queryByIds(params._ids.split(',')),
    };
  }

  @Post('add')
  async create(
    @Body() params: AddPaymodeParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<PaymodeSchemaNamespace.DataObject>> {
    if (params.isDefault) {
      await this.taxesService.resetDefault({
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      });
    }
    const result = await this.taxesService.create({
      name: params.name,
      desc: params.desc,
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
    @Body() params: UpdatePaymodeParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<PaymodeSchemaNamespace.Data>> {
    if (params.isDefault) {
      await this.taxesService.resetDefault({
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      });
    }
    const result = await this.taxesService.update(params._id, {
      name: params.name,
      desc: params.desc,
      enable: params.enable,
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
    @Query() params: DeletePaymodeParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<PaymodeSchemaNamespace.Data>> {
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
