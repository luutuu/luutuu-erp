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
import { CategorySchemaNamespace } from './category.schema';
import { CategoryService } from './category.service';
import { AuthMiddlewareRequest } from 'src/auth/auth.interface';
import { ProjectMiddlewareRequest } from 'src/setting/project/project.interface';
import { Types as MongooseTypes } from 'mongoose';
import {
  AddCategoryParamsDto,
  DeleteUserCategoryParamsDto,
  ListCategoryParamsDto,
  QueryByIdsParamsDto,
  UpdateUserCategoryParamsDto,
} from './category.interface';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('category')
export class CategoryController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private readonly categoryService: CategoryService
  ) {}

  @Get('list')
  async listCategorys(
    @Query() params: ListCategoryParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<Pagination.PaginationResponseTypedef<CategorySchemaNamespace.Data[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.categoryService.list(
        {
          name: params.name,
          belongTo: params.belongTo,
          enable: params.enable,
          tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
        },
        { pageNo: params.pageNo ?? 1, pageSize: params.pageSize ?? 10 }
      ),
    };
  }

  @Get('queryByIds')
  async queryByIds(
    @Query() params: QueryByIdsParamsDto
  ): Promise<ResponseConvention<CategorySchemaNamespace.DataObject[]>> {
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: await this.categoryService.queryByIds(params._ids.split(',')),
    };
  }

  @Post('add')
  async addCategorys(
    @Body() params: AddCategoryParamsDto,
    @Req() req: AuthMiddlewareRequest & ProjectMiddlewareRequest
  ): Promise<ResponseConvention<CategorySchemaNamespace.DataObject>> {
    const category = await this.categoryService.create({
      name: params.name,
      desc: params.desc,
      color: params.color,
      belongTo: params.belongTo,
      projectId: new MongooseTypes.ObjectId(req._projectId),
      createUser: new MongooseTypes.ObjectId(req._user._id),
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      tenantId: new MongooseTypes.ObjectId(req._user.tenantId),
    });
    this.logger.info(`User ${req._user._id} add category: ${category._id.toString()}.`);
    return {
      code: HttpStatus.OK,
      success: true,
      message: 'success',
      data: category.toObject(),
    };
  }

  @Put('update')
  async updateCategory(
    @Req() req: AuthMiddlewareRequest,
    @Body() params: UpdateUserCategoryParamsDto
  ): Promise<ResponseConvention<CategorySchemaNamespace.Data>> {
    const category = await this.categoryService.update(params._id, {
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      ...params,
    });
    if (!category) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} update category: ${category}`);
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: category,
    };
  }

  @Delete('delete')
  async deleteCategory(
    @Req() req: AuthMiddlewareRequest,
    @Query() params: DeleteUserCategoryParamsDto
  ): Promise<ResponseConvention<CategorySchemaNamespace.Data>> {
    const category = await this.categoryService.update(params._id, {
      updateUser: new MongooseTypes.ObjectId(req._user._id),
      enable: false,
      deleteFlag: true,
    });
    if (!category) throw new HttpException('未找到', HttpStatus.BAD_REQUEST);
    this.logger.info(`User ${req._user._id} delete category: ${category}`);
    return {
      code: HttpStatus.OK,
      message: 'success',
      success: true,
      data: category,
    };
  }
}
