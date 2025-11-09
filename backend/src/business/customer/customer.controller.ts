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
import { CustomerService } from './customer.service';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { ProjectMiddlewareRequest } from 'src/setting/project/project.interface';
import {
  AddCustomerParamsDto,
  ListCustomerParamsDto,
  QueryByIdsParamsDto,
  UpdateCustomerParamsDto,
  DeleteCustomerParamsDto,
  DashboardCollectParamsDto,
  DashboardCollectResponseTypedef,
} from './customer.interface';
import { CustomerSchemaNamespace } from './customer.schema';
import { Types as MongooseTypes } from 'mongoose';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('customer')
export class CustomerController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly customerService: CustomerService
  ) {}

  @Get('dashboard/collect')
  async dashboardCollect(
    @Query() params: DashboardCollectParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<DashboardCollectResponseTypedef>> {
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.customerService.dashboardCollect({
        projectId: new MongooseTypes.ObjectId(req._projectId),
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      }),
    };
  }

  @Get('list')
  async list(
    @Query() params: ListCustomerParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<CustomerSchemaNamespace.Data[]>> {
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.customerService.list(
        {
          enable: params.enable,
          name: params.name,
          deleteFlag: false,
          status: params.status,
          projectId: new MongooseTypes.ObjectId(req._projectId),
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
  ): Promise<ResponseConvention<CustomerSchemaNamespace.DataObject[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.customerService.queryByIds(params._ids.split(',')),
    };
  }

  @Post('add')
  async create(
    @Body() params: AddCustomerParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<CustomerSchemaNamespace.DataObject>> {
    const result = await this.customerService.create({
      name: params.name,
      type: params.type,
      contact: params.contact,
      contactType: params.contactType,
      desc: params.desc,
      status: params.status,
      tags: params.tags.map((item) => new MongooseTypes.ObjectId(item)),
      manager: new MongooseTypes.ObjectId(params.manager),
      createUser: new MongooseTypes.ObjectId(req._user._id),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      projectId: new MongooseTypes.ObjectId(req._projectId),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });

    this.logger.info(`User ${req._user._id} add customer: ${result._id}`);
    return {
      data: result,
      message: 'success',
      success: true,
      code: HttpStatus.OK,
    };
  }

  @Put('update')
  async update(
    @Body() params: UpdateCustomerParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<CustomerSchemaNamespace.Data>> {
    const result = await this.customerService.update(params._id, {
      name: params.name,
      contact: params.contact,
      contactType: params.contactType,
      desc: params.desc,
      enable: params.enable,
      status: params.status,
      tags: params.tags ? params.tags.map((item) => new MongooseTypes.ObjectId(item)) : undefined,
      manager: params.manager ? new MongooseTypes.ObjectId(params.manager) : undefined,
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    });
    if (!result) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} update customer: ${result._id}`);
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }

  @Delete('delete')
  async delete(
    @Query() params: DeleteCustomerParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<CustomerSchemaNamespace.Data>> {
    const result = await this.customerService.delete(params._id, req._user);
    if (!result) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} delete customer: ${result._id}`);
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }
}
