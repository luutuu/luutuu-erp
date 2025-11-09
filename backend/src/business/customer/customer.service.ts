import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserSessionData } from 'src/login/login.interface';
import { USER_SCHEMA_COLLECTION_NAME } from 'src/user/user.interface';
import { DBFactoryAdd, excludeEmptyValue, DBFactoryUpdate, DBFactoryRemove } from 'src/_utils/schema.operation';
import { CustomerSchemaNamespace } from './customer.schema';
import { Types as MongooseTypes } from 'mongoose';
import { CATEGORY_SCHEMA_COLLECTION_NAME } from '../category/category.interface';
import { CustomerStatusEnum, CustomerTypeEnum, DashboardCollectResponseTypedef } from './customer.interface';

@Injectable()
export class CustomerService {
  constructor(
    @InjectModel(CustomerSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly customerModel: Model<CustomerSchemaNamespace.SchemaTypedef>
  ) {}

  async create(params: CustomerSchemaNamespace.Meta): Promise<CustomerSchemaNamespace.Data> {
    return this.customerModel.insertOne(DBFactoryAdd<CustomerSchemaNamespace.SchemaTypedef>(params));
  }

  async queryByIds(ids: string[]): Promise<CustomerSchemaNamespace.Data[]> {
    return this.customerModel.find({ _id: { $in: ids.map((item) => new MongooseTypes.ObjectId(item)) } });
  }

  async dashboardCollect(condition: Partial<CustomerSchemaNamespace.Meta>): Promise<DashboardCollectResponseTypedef> {
    const matchCondition = {
      ...excludeEmptyValue(condition),
    };

    const result = await this.customerModel
      .aggregate([
        { $match: matchCondition },
        {
          $facet: {
            // 正式客户数（未被删除）
            customerTotal: [
              { $match: { status: CustomerStatusEnum.FORMAL, deleteFlag: { $ne: true } } },
              { $count: 'count' },
            ],
            // 潜在客户数（未被删除）
            potentialTotal: [
              { $match: { status: CustomerStatusEnum.INFORMAL, deleteFlag: { $ne: true } } },
              { $count: 'count' },
            ],
            // 个人正式客户（且未被删除）
            customerPersonal: [
              {
                $match: {
                  status: CustomerStatusEnum.FORMAL,
                  type: CustomerTypeEnum.PERSONAL,
                  deleteFlag: { $ne: true },
                },
              },
              { $count: 'count' },
            ],
            // 公司正式客户（且未被删除）
            customerCompany: [
              {
                $match: {
                  status: CustomerStatusEnum.FORMAL,
                  type: CustomerTypeEnum.COMPANY,
                  deleteFlag: { $ne: true },
                },
              },
              { $count: 'count' },
            ],
            // 个人潜在客户（且未被删除）
            potentialPersonal: [
              {
                $match: {
                  status: CustomerStatusEnum.INFORMAL,
                  type: CustomerTypeEnum.PERSONAL,
                  deleteFlag: { $ne: true },
                },
              },
              { $count: 'count' },
            ],
            // 公司潜在客户（且未被删除）
            potentialCompany: [
              {
                $match: {
                  status: CustomerStatusEnum.INFORMAL,
                  type: CustomerTypeEnum.COMPANY,
                  deleteFlag: { $ne: true },
                },
              },
              { $count: 'count' },
            ],
            // 被删除的潜在客户
            potentialDeleted: [
              { $match: { status: CustomerStatusEnum.INFORMAL, deleteFlag: true } },
              { $count: 'count' },
            ],
            // 被删除的正式客户
            customerDeleted: [{ $match: { status: CustomerStatusEnum.FORMAL, deleteFlag: true } }, { $count: 'count' }],
          },
        },
      ])
      .exec();

    const facets = result[0];

    return {
      // 正式客户数（未被删除）
      customerTotal: facets.customerTotal[0]?.count || 0,
      // 潜在客户数（未被删除）
      potentialTotal: facets.potentialTotal[0]?.count || 0,
      // 个人正式客户（且未被删除）
      customerPersonal: facets.customerPersonal[0]?.count || 0,
      // 公司正式客户（且未被删除）
      customerCompany: facets.customerCompany[0]?.count || 0,
      // 个人潜在客户（且未被删除）
      potentialPersonal: facets.potentialPersonal[0]?.count || 0,
      // 公司潜在客户（且未被删除）
      potentialCompany: facets.potentialCompany[0]?.count || 0,
      // 被删除的潜在客户
      potentialDeleted: facets.potentialDeleted[0]?.count || 0,
      // 被删除的正式客户
      customerDeleted: facets.customerDeleted[0]?.count || 0,
    };
  }

  async list(
    queryParams: Partial<CustomerSchemaNamespace.DataObject>,
    pagination: Pagination.SearchParams
  ): Promise<Pagination.DataTypeDef<CustomerSchemaNamespace.Data[]>> {
    const { pageNo = 1, pageSize = 10 } = pagination;
    const skip = (pageNo - 1) * pageSize;

    const searchParams = excludeEmptyValue({
      ...queryParams,
      name: queryParams.name ? { $regex: queryParams.name, $options: 'i' } : undefined,
    });

    const [data, total] = await Promise.all([
      this.customerModel
        .aggregate([
          { $match: searchParams },
          { $sort: { createtime: -1 } },
          { $skip: +skip },
          { $limit: +pageSize },
          {
            $lookup: {
              from: USER_SCHEMA_COLLECTION_NAME,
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
          {
            $lookup: {
              from: CATEGORY_SCHEMA_COLLECTION_NAME,
              localField: 'tags',
              foreignField: '_id',
              as: 'tagsInfo',
              pipeline: [
                {
                  $project: {
                    _id: 1,
                    name: 1,
                    color: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              tags: '$tagsInfo',
            },
          },
          { $project: { managerInfo: 0, tagsInfo: 0 } },
        ])
        .exec(),
      this.customerModel.countDocuments(searchParams).exec(),
    ]);
    return {
      rows: data,
      total,
      pageNo,
      pageSize,
      hasMore: skip + data.length < total,
    };
  }

  async update(id: string, params: Partial<CustomerSchemaNamespace.SchemaTypedef>) {
    return this.customerModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<CustomerSchemaNamespace.SchemaTypedef>(excludeEmptyValue(params)),
      {
        upsert: true,
      }
    );
  }

  async delete(id: string, user: UserSessionData) {
    return this.customerModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<CustomerSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(user._id),
      }),
      {
        upsert: true,
      }
    );
  }
}
