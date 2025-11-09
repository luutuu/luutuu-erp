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
import { ProductService } from './product.service';
import {
  AddProductsParamsDto,
  DeleteProductParamsDto,
  ListProductsParamsDto,
  UpdateProductParamsDto,
} from './product.interface';
import { ProductSchemaNamespace } from './product.schema';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { Types as MongooseTypes } from 'mongoose';
import { ProjectMiddlewareRequest } from 'src/setting/project/project.interface';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('product')
export class ProductController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly productService: ProductService
  ) {}

  @Get('list')
  async listProducts(
    @Query() params: ListProductsParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<ProductSchemaNamespace.Data[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.productService.listProducts(
        {
          name: params.name,
          categoryId: params.categoryId ? new MongooseTypes.ObjectId(params.categoryId) : undefined,
          tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
        },
        { pageNo: params.pageNo ?? 1, pageSize: params.pageSize ?? 10 }
      ),
    };
  }

  @Post('add')
  async addProduct(
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest,
    @Body() params: AddProductsParamsDto
  ): Promise<ResponseConvention<ProductSchemaNamespace.DataObject>> {
    const product = await this.productService.createProduct({
      code: params.code,
      name: params.name,
      desc: params.desc,
      price: params.price,
      images: params.images,
      unit: params.unit,
      isPurchase: params.isPurchase,
      isSale: params.isSale,
      stock: params.stock,
      stockWarning: params.stockWarning,
      cost: params.cost,
      purchaseSupplier:
        params.purchaseSupplier && params.isPurchase ? new MongooseTypes.ObjectId(params.purchaseSupplier) : undefined,
      categoryId: new MongooseTypes.ObjectId(params.categoryId),
      projectId: new MongooseTypes.ObjectId(req._projectId),
      createUser: new MongooseTypes.ObjectId(req._user._id),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });
    this.logger.info(`User ${req._user._id} add product: ${product._id}`);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: product.toObject(),
    };
  }

  @Put('update')
  async updateProduct(
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest,
    @Body() params: UpdateProductParamsDto
  ): Promise<ResponseConvention<ProductSchemaNamespace.Data>> {
    const product = await this.productService.updateProduct(params._id, {
      code: params.code,
      name: params.name,
      desc: params.desc,
      price: params.price,
      images: params.images,
      unit: params.unit,
      isPurchase: params.isPurchase,
      isSale: params.isSale,
      stock: params.stock,
      stockWarning: params.stockWarning,
      cost: params.cost,
      purchaseSupplier:
        params.purchaseSupplier && params.isPurchase ? new MongooseTypes.ObjectId(params.purchaseSupplier) : undefined,
      categoryId: new MongooseTypes.ObjectId(params.categoryId),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    });
    if (!product) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} update product: ${product._id}`);
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: product,
    };
  }

  @Delete('delete')
  async deleteProduct(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: DeleteProductParamsDto
  ): Promise<ResponseConvention<ProductSchemaNamespace.Data>> {
    const product = await this.productService.deleteProduct(params._id, {
      updateUser: new MongooseTypes.ObjectId(req._user._id),
    });
    if (!product) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} delete product: ${product._id}`);
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: product,
    };
  }
}
