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
import { OrderService } from './order.service';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { ProjectMiddlewareRequest } from 'src/setting/project/project.interface';
import {
  AddOrderParamsDto,
  DashboardTenderRangeResponseTypedef,
  DeleteOrderParamsDto,
  GetDashboardCollectParamsDto,
  GetDashboardTrendParamsDto,
  GetDashboardUnpaidParamsDto,
  ListOrderParamsDto,
  OrderStatusEnum,
  QuotationGenerateOrderParamsDto,
  UpdateOrderParamsDto,
} from './order.interface';
import { OrderSchemaNamespace } from './order.schema';
import { Types as MongooseTypes } from 'mongoose';
import Decimal from 'decimal.js';
import { ProductProviderService } from '../product/product.provide.service';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('order')
export class OrderController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly orderService: OrderService,
    @Inject(forwardRef(() => ProductProviderService))
    private readonly productService: ProductProviderService
  ) {}

  @Get('dashboard/collect')
  async dashboardCollect(
    @Query() params: GetDashboardCollectParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<Record<string, { order: number; total: number }>>> {
    const result = await this.orderService.collectByDays(
      {
        projectId: new MongooseTypes.ObjectId(req._projectId),
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      },
      params.days
    );
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: result,
    };
  }

  @Get('dashboard/trend')
  async dashboardTrend(
    @Query() params: GetDashboardTrendParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<DashboardTenderRangeResponseTypedef>> {
    const result = await this.orderService.trendByRange(
      {
        projectId: new MongooseTypes.ObjectId(req._projectId),
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      },
      params.range
    );
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: result,
    };
  }

  @Get('dashboard/unpaid')
  async dashboardUnpaid(
    @Query() params: GetDashboardUnpaidParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<
    ResponseConvention<{
      unpaidCount: 0;
      unpaidTotal: 0;
    }>
  > {
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.orderService.collectUnpaid({
        projectId: new MongooseTypes.ObjectId(req._projectId),
        tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
      }),
    };
  }

  @Get('findById')
  async findById(
    @Query() params: { _id: string },
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<OrderSchemaNamespace.Data | null>> {
    if (!params._id) throw new HttpException('ID is required', HttpStatus.BAD_REQUEST);
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.orderService.findById(params._id),
    };
  }

  @Get('list')
  async list(
    @Query() params: ListOrderParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<OrderSchemaNamespace.Data[]>> {
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: await this.orderService.list(
        {
          enable: params.enable,
          type: params.type,
          deleteFlag: false,
          status: params.status,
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
    @Body() params: AddOrderParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<OrderSchemaNamespace.DataObject>> {
    let totalPrice = new Decimal(0);
    let subTotalPrice = new Decimal(0);
    const orderContent = params.content.map((item) => {
      const itemTotal = new Decimal(item.price).mul(item.quantity).toFixed(2, Decimal.ROUND_DOWN);
      subTotalPrice = subTotalPrice.add(itemTotal);
      return {
        productId: new MongooseTypes.ObjectId(item.productId),
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        unit: item.unit,
        totalPrice: itemTotal,
      };
    });
    const result = await this.orderService.create({
      desc: params.desc,
      status: params.status,
      type: params.type,
      endDate: params.endDate,
      content: orderContent,
      contact: params.contact,
      contactType: params.contactType,
      taxes: params.taxes,
      taxesName: params.taxesName,
      managerName: params.managerName,
      customerName: params.customerName,
      subTotalPrice: subTotalPrice.toFixed(2, Decimal.ROUND_DOWN),
      totalPrice: subTotalPrice
        .mul(new Decimal(params.taxes).div(100))
        .add(subTotalPrice)
        .toFixed(2, Decimal.ROUND_DOWN),
      taxesId: new MongooseTypes.ObjectId(params.taxesId),
      customer: new MongooseTypes.ObjectId(params.customer),
      manager: new MongooseTypes.ObjectId(params.manager),
      createUser: new MongooseTypes.ObjectId(req._user._id),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      projectId: new MongooseTypes.ObjectId(req._projectId),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });

    this.logger.info(`User ${req._user._id} add order: ${result._id}`);
    return {
      data: result,
      message: 'success',
      success: true,
      code: HttpStatus.OK,
    };
  }

  @Put('update')
  async update(
    @Body() params: UpdateOrderParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<OrderSchemaNamespace.Data>> {
    let subTotalPrice = new Decimal(0);
    const orderContent = params.content?.map((item) => {
      const itemTotal = new Decimal(item.price).mul(item.quantity).toFixed(2, Decimal.ROUND_DOWN);
      subTotalPrice = subTotalPrice.add(itemTotal);
      return {
        productId: new MongooseTypes.ObjectId(item.productId),
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        unit: item.unit,
        totalPrice: itemTotal,
      };
    });
    const result = await this.orderService.update(params._id, {
      desc: params.desc,
      status: params.status,
      type: params.type,
      endDate: params.endDate,
      subTotalPrice: params.content ? subTotalPrice.toFixed(2, Decimal.ROUND_DOWN) : undefined,
      // 要计算总价，必须要传递content和taxes
      totalPrice:
        params.content && params.taxes
          ? subTotalPrice.mul(new Decimal(params.taxes).div(100)).add(subTotalPrice).toFixed(2, Decimal.ROUND_DOWN)
          : undefined,
      content: orderContent,
      contact: params.contact,
      contactType: params.contactType,
      taxes: params.taxes,
      taxesName: params.taxesName,
      managerName: params.managerName,
      customerName: params.customerName,
      taxesId: params.taxesId ? new MongooseTypes.ObjectId(params.taxesId) : undefined,
      customer: params.customer ? new MongooseTypes.ObjectId(params.customer) : undefined,
      manager: params.customer ? new MongooseTypes.ObjectId(params.manager) : undefined,
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    });
    if (!result) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} update order: ${result._id}`);
    if (result?.status === OrderStatusEnum.COMPLETED) {
      // 如果订单状态是已完成，则需要更新产品库存
      this.productService.updateProductStock(
        result.content.map((item) => ({ productId: item.productId, operate: 'sub', stock: item.quantity })) // 这里假设订单完成后是减少库存
      );
    }
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }

  @Delete('delete')
  async delete(
    @Query() params: DeleteOrderParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<OrderSchemaNamespace.Data>> {
    const result = await this.orderService.delete(params._id, req._user);
    if (!result) throw new HttpException('未找到目标内容', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} delete order: ${result._id}`);
    return {
      success: true,
      code: HttpStatus.OK,
      message: 'success',
      data: result,
    };
  }

  @Post('quotation/generateOrder')
  async quotationGenerateOrder(
    @Body() params: QuotationGenerateOrderParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<OrderSchemaNamespace.DataObject>> {
    const result = await this.orderService.quotationGenerateOrder(params._id, req._user._id);
    if (!result) throw new HttpException('未找到目标内容', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} generate order from quotation: ${params._id}, new order: ${result?._id}`);
    return {
      message: 'success',
      success: true,
      code: HttpStatus.OK,
      data: result,
    };
  }
}
