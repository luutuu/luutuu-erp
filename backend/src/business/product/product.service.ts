import { Inject, Injectable } from '@nestjs/common';
import { ProductSchemaNamespace } from './product.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryAdd, DBFactoryUpdate, excludeEmptyValue } from 'src/_utils/schema.operation';
import { SUPPLIER_SCHEMA_COLLECTION_NAME } from 'src/supplier/supplier.interface';
import { CATEGORY_SCHEMA_COLLECTION_NAME } from '../category/category.interface';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class ProductService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    @InjectModel(ProductSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly productModel: Model<ProductSchemaNamespace.SchemaTypedef>
  ) {}

  async listProducts(
    queryParams: Partial<ProductSchemaNamespace.SchemaTypedef>,
    { pageNo = 1, pageSize = 10 }: Pagination.SearchParams
  ) {
    const skip = (pageNo - 1) * pageSize;
    // todo 添加模糊查询
    const searchParams = excludeEmptyValue({
      ...queryParams,
      name: queryParams.name ? { $regex: queryParams.name, $options: 'i' } : undefined,
      deleteFlag: false,
    });

    // 使用分离查询优化内存使用
    const [dataResult, totalResult] = await Promise.all([
      this.productModel
        .aggregate([
          { $match: searchParams },
          {
            $lookup: {
              from: CATEGORY_SCHEMA_COLLECTION_NAME,
              localField: 'categoryId',
              foreignField: '_id',
              as: 'category',
              pipeline: [
                {
                  $project: {
                    _id: 1,
                    name: 1,
                    color: 1,
                    desc: 1,
                  },
                },
              ],
            },
          },
          {
            $unwind: {
              path: '$category',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: SUPPLIER_SCHEMA_COLLECTION_NAME,
              localField: 'purchaseSupplier',
              foreignField: '_id',
              as: 'supplier',
              pipeline: [
                {
                  $project: {
                    _id: 1,
                    name: 1,
                  },
                },
              ],
            },
          },
          {
            $unwind: {
              path: '$supplier',
              preserveNullAndEmptyArrays: true,
            },
          },
          { $sort: { index: 1, createtime: -1 } },
          { $skip: +skip },
          { $limit: +pageSize },
        ])
        .exec(),
      this.productModel.countDocuments(searchParams).exec(),
    ]);

    const total = totalResult;
    const totalPages = Math.ceil(total / pageSize);
    const hasMore = pageNo < totalPages;
    return {
      pageNo: +pageNo,
      pageSize: +pageSize,
      hasMore: hasMore,
      total: total,
      rows: dataResult,
    };
  }

  async createProduct(productData: ProductSchemaNamespace.Meta): Promise<ProductSchemaNamespace.Data> {
    return this.productModel.insertOne(DBFactoryAdd<ProductSchemaNamespace.SchemaTypedef>(productData));
  }

  async updateProduct(id: string, params: Partial<ProductSchemaNamespace.SchemaTypedef>) {
    return this.productModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<ProductSchemaNamespace.SchemaTypedef>(excludeEmptyValue(params)),
      {
        upsert: true,
      }
    );
  }

  async deleteProduct(id: string, params: Partial<ProductSchemaNamespace.SchemaTypedef> = {}) {
    // 逻辑删除
    return this.productModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<ProductSchemaNamespace.SchemaTypedef>({
        ...params,
        deleteFlag: true,
      }),
      {
        upsert: true,
      }
    );
  }
}
