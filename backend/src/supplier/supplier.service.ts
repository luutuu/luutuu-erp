import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate, excludeEmptyValue } from 'src/_utils/schema.operation';
import { SupplierSchemaNamespace } from './supplier.schema';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { UserSessionData } from 'src/login/login.interface';
import { Types as MongooseTypes } from 'mongoose';

@Injectable()
export class SupplierService {
  constructor(
    @InjectModel(SupplierSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly supplierModel: Model<SupplierSchemaNamespace.SchemaTypedef>
  ) {}

  async create(params: SupplierSchemaNamespace.Meta): Promise<SupplierSchemaNamespace.Data> {
    return this.supplierModel.insertOne(DBFactoryAdd<SupplierSchemaNamespace.SchemaTypedef>(params));
  }

  async queryByIds(ids: string[]): Promise<SupplierSchemaNamespace.Data[]> {
    return this.supplierModel.find({ _id: { $in: ids.map((item) => new MongooseTypes.ObjectId(item)) } });
  }

  async list(
    queryParams: Partial<SupplierSchemaNamespace.DataObject>,
    pagination: Pagination.SearchParams
  ): Promise<Pagination.DataTypeDef<SupplierSchemaNamespace.Data[]>> {
    const { pageNo = 1, pageSize = 10 } = pagination;
    const skip = (pageNo - 1) * pageSize;

    const searchParams = excludeEmptyValue({
      ...queryParams,
      contactUser: queryParams.contactUser ? { $regex: queryParams.contactUser, $options: 'i' } : undefined,
      name: queryParams.name ? { $regex: queryParams.name, $options: 'i' } : undefined,
    });

    const [data, total] = await Promise.all([
      this.supplierModel
        .aggregate([
          { $match: searchParams },
          { $sort: { createtime: -1 } },
          { $skip: +skip },
          { $limit: +pageSize },
          {
            $lookup: {
              from: USER_SCHEMA_COLLECTION_NAME, // users collection
              localField: 'manager',
              foreignField: '_id',
              as: 'managerInfo',
            },
          },
          {
            $addFields: {
              managerName: { $arrayElemAt: ['$managerInfo.name', 0] },
            },
          },
          { $project: { managerInfo: 0 } },
        ])
        .exec(),
      this.supplierModel.countDocuments(searchParams).exec(),
    ]);
    return {
      rows: data,
      total,
      pageNo,
      pageSize,
      hasMore: skip + data.length < total,
    };
  }

  async update(id: string, params: Partial<SupplierSchemaNamespace.SchemaTypedef>) {
    return this.supplierModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<SupplierSchemaNamespace.SchemaTypedef>(excludeEmptyValue(params)),
      {
        upsert: true,
      }
    );
  }

  async delete(id: string, user: UserSessionData) {
    return this.supplierModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<SupplierSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(user._id),
      }),
      {
        upsert: true,
      }
    );
  }
}
