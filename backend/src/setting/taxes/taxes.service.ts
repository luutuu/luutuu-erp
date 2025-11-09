import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserSessionData } from 'src/login/login.interface';
import { DBFactoryAdd, excludeEmptyValue, DBFactoryUpdate, DBFactoryRemove } from 'src/_utils/schema.operation';
import { TaxesSchemaNamespace } from './taxes.schema';
import { Types as MongooseTypes } from 'mongoose';

@Injectable()
export class TaxesService {
  constructor(
    @InjectModel(TaxesSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly taxesModel: Model<TaxesSchemaNamespace.SchemaTypedef>
  ) {}

  async create(params: TaxesSchemaNamespace.Meta & { enable: boolean }): Promise<TaxesSchemaNamespace.Data> {
    return this.taxesModel.insertOne(DBFactoryAdd<TaxesSchemaNamespace.SchemaTypedef>(params));
  }

  async queryByIds(ids: string[]): Promise<TaxesSchemaNamespace.Data[]> {
    return this.taxesModel.find({ _id: { $in: ids.map((item) => new MongooseTypes.ObjectId(item)) } });
  }

  async list(
    queryParams: Partial<TaxesSchemaNamespace.DataObject>,
    pagination: Pagination.SearchParams
  ): Promise<Pagination.DataTypeDef<TaxesSchemaNamespace.Data[]>> {
    const { pageNo = 1, pageSize = 10 } = pagination;
    const skip = (pageNo - 1) * pageSize;

    const searchParams = excludeEmptyValue({
      ...queryParams,
      name: queryParams.name ? { $regex: queryParams.name, $options: 'i' } : undefined,
    });

    const [data, total] = await Promise.all([
      this.taxesModel
        .aggregate([{ $match: searchParams }, { $sort: { createtime: -1 } }, { $skip: +skip }, { $limit: +pageSize }])
        .exec(),
      this.taxesModel.countDocuments(searchParams).exec(),
    ]);
    return {
      rows: data,
      total,
      pageNo,
      pageSize,
      hasMore: skip + data.length < total,
    };
  }

  async update(id: string, params: Partial<TaxesSchemaNamespace.SchemaTypedef>) {
    return this.taxesModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<TaxesSchemaNamespace.SchemaTypedef>(excludeEmptyValue(params)),
      {
        upsert: true,
      }
    );
  }

  async resetDefault(params: Partial<TaxesSchemaNamespace.SchemaTypedef>) {
    return this.taxesModel.updateMany(
      {
        ...params,
        isDefault: true,
      },
      {
        $set: {
          isDefault: false,
        },
      }
    );
  }

  async delete(id: string, user: UserSessionData) {
    return this.taxesModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<TaxesSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(user._id),
      }),
      {
        upsert: true,
      }
    );
  }
}
