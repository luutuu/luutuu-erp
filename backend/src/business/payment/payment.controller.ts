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
import { Types as MongooseTypes } from 'mongoose';
import { PaymentService } from './payment.service';
import {
  AddPaymentParamsDto,
  DeletePaymentParamsDto,
  ListPaymentParamsDto,
  UpdatePaymentParamsDto,
} from './payment.interface';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { ProjectMiddlewareRequest } from 'src/setting/project/project.interface';
import { PaymentSchemaNamespace } from './payment.schema';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('payment')
export class PaymentController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly paymentService: PaymentService
  ) {}

  @Get('list')
  async list(
    @Query() params: ListPaymentParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<PaymentSchemaNamespace.Data[]>> {
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.paymentService.list(
        {
          enable: true,
          deleteFlag: false,
          customerName: params.customerName,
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

  @Post('add')
  async create(
    @Body() params: AddPaymentParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<PaymentSchemaNamespace.DataObject>> {
    const result = await this.paymentService.create({
      desc: params.desc,
      managerName: params.managerName,
      customerName: params.customerName,
      paymodeName: params.paymodeName,
      value: params.value,
      orderIndex: params.orderIndex,
      payDate: params.payDate,
      order: new MongooseTypes.ObjectId(params.order),
      paymode: new MongooseTypes.ObjectId(params.paymode),
      customer: new MongooseTypes.ObjectId(params.customer),
      manager: new MongooseTypes.ObjectId(params.manager),
      createUser: new MongooseTypes.ObjectId(req._user._id),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      projectId: new MongooseTypes.ObjectId(req._projectId),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });
    this.logger.info(`User ${req._user._id} add payment: ${result._id}`);
    return {
      data: result,
      message: 'success',
      success: true,
      code: HttpStatus.OK,
    };
  }

  @Put('update')
  async update(
    @Body() params: UpdatePaymentParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<PaymentSchemaNamespace.Data>> {
    const result = await this.paymentService.update(params._id, {
      desc: params.desc,
      value: params.value,
      payDate: params.payDate,
      orderIndex: params.orderIndex,
      order: params.order ? new MongooseTypes.ObjectId(params.order) : undefined,
      paymodeName: params.paymodeName,
      paymode: params.paymode ? new MongooseTypes.ObjectId(params.paymode) : undefined,
      customerName: params.customerName,
      customer: params.customer ? new MongooseTypes.ObjectId(params.customer) : undefined,
      managerName: params.managerName,
      manager: params.manager ? new MongooseTypes.ObjectId(params.manager) : undefined,
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    });
    if (!result) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} update payment: ${result._id}`);
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }

  @Delete('delete')
  async delete(
    @Query() params: DeletePaymentParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<PaymentSchemaNamespace.Data>> {
    const result = await this.paymentService.delete(params._id, req._user);
    if (!result) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} delete payment: ${result._id}`);
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }
}
