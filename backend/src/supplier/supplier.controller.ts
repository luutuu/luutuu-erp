import { Body, Controller, Delete, Get, HttpStatus, Post, Put, Query, Req } from '@nestjs/common';
import { SupplierService } from './supplier.service';
import {
  AddSupplierParamsDto,
  DeleteSupplierParamsDto,
  ListSupplierParamsDto,
  QueryByIdsParamsDto,
  UpdateSupplierParamsDto,
} from './supplier.interface';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { SupplierSchemaNamespace } from './supplier.schema';
import { Types as MongooseTypes } from 'mongoose';
import { ProjectMiddlewareRequest } from 'src/setting/project/project.interface';

@Controller('supplier')
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

  @Post('add')
  async create(
    @Body() params: AddSupplierParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<SupplierSchemaNamespace.DataObject>> {
    return {
      data: await this.supplierService.create({
        name: params.name,
        contact: params.contact,
        manager: new MongooseTypes.ObjectId(params.manager),
        contactType: params.contactType,
        contactUser: params.contactUser,
        desc: params.desc,
        createUser: new MongooseTypes.ObjectId(req._user._id),
        updateUser: new MongooseTypes.ObjectId(req._user._id),
        projectId: new MongooseTypes.ObjectId(req._projectId),
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      }),
      message: 'success',
      success: true,
      code: HttpStatus.OK,
    };
  }

  @Get('list')
  async list(
    @Query() params: ListSupplierParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<SupplierSchemaNamespace.Data[]>> {
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.supplierService.list(
        {
          enable: params.enable,
          name: params.name,
          contactUser: params.contactUser,
          deleteFlag: false,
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
  ): Promise<ResponseConvention<SupplierSchemaNamespace.DataObject[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.supplierService.queryByIds(params._ids.split(',')),
    };
  }

  @Put('update')
  async update(@Body() params: UpdateSupplierParamsDto, @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest) {
    return this.supplierService.update(params._id, {
      name: params.name,
      contact: params.contact,
      contactType: params.contactType,
      contactUser: params.contactUser,
      desc: params.desc,
      enable: params.enable,
      manager: params.manager ? new MongooseTypes.ObjectId(params.manager) : undefined,
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      projectId: new MongooseTypes.ObjectId(req._projectId),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });
  }

  @Delete('delete')
  async delete(@Query() params: DeleteSupplierParamsDto, @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest) {
    return this.supplierService.delete(params._id, req._user);
  }
}
