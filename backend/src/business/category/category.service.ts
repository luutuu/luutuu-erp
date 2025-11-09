import { Injectable } from '@nestjs/common';
import { CategorySchemaNamespace } from './category.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { excludeEmptyValue, DBFactoryAdd, DBFactoryUpdate } from 'src/_utils/schema.operation';
import { Types as MongooseTypes } from 'mongoose';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(CategorySchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly categoryModel: Model<CategorySchemaNamespace.SchemaTypedef>
  ) {}

  async queryByIds(ids: string[]): Promise<CategorySchemaNamespace.Data[]> {
    return this.categoryModel.find({ _id: { $in: ids.map((item) => new MongooseTypes.ObjectId(item)) } });
  }

  async list(
    queryParams: Partial<CategorySchemaNamespace.SchemaTypedef>,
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
      this.categoryModel
        .find(searchParams)
        .sort({ index: 1, createtime: -1 }) // 默认按创建时间倒序排列
        .skip(+skip)
        .limit(+pageSize)
        .exec(),
      this.categoryModel.countDocuments(searchParams).exec(),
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

  async create(params: CategorySchemaNamespace.Meta) {
    return this.categoryModel.insertOne(DBFactoryAdd<CategorySchemaNamespace.SchemaTypedef>(params));
  }

  async update(id: string, params: Partial<CategorySchemaNamespace.SchemaTypedef>) {
    return this.categoryModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<CategorySchemaNamespace.SchemaTypedef>(excludeEmptyValue(params)),
      {
        upsert: true,
      }
    );
  }
}
