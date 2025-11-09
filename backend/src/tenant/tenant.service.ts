import { Injectable } from '@nestjs/common';
import { TenantPlanTypeEnum, TenantSchemaNamespace } from './tenant.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types as MongooseTypes } from 'mongoose';
import { DBFactoryAdd, DBFactoryUpdate } from 'src/_utils/schema.operation';
import { UserSchemaNamespace } from 'src/user/user.schema';
import { ListTenantParamsDto } from './tenant.interface';
import { UserSessionData } from 'src/login/login.interface';

@Injectable()
export class TenantService {
  constructor(
    @InjectModel(TenantSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly tenantModel: Model<TenantSchemaNamespace.Data>
  ) {}

  async queryById(id: string): Promise<TenantSchemaNamespace.Data | undefined> {
    const result = await this.tenantModel.findById(id);
    return result?.toObject();
  }

  async insert(params: TenantSchemaNamespace.Meta): Promise<TenantSchemaNamespace.Data> {
    return await this.tenantModel.insertOne<TenantSchemaNamespace.SchemaTypedef>(
      DBFactoryAdd<TenantSchemaNamespace.SchemaTypedef>(params)
    );
  }

  async registerTenantByUser(user: UserSchemaNamespace.DataObject) {
    return await this.insert({
      name: user.name,
      createUser: user._id,
      updateUser: user._id,
      administrator: user._id,
      plan: TenantPlanTypeEnum.FREE,
    });
  }

  async listTenant(params: ListTenantParamsDto): Promise<Pagination.DataTypeDef<TenantSchemaNamespace.Data[]>> {
    const { pageNo = 1, pageSize = 10, name } = params;
    const skip = (pageNo - 1) * pageSize;
    const searchParams = {};
    if (name) searchParams['name'] = new RegExp(name, 'i');
    const [tenants, total] = await Promise.all([
      this.tenantModel.find(searchParams).skip(skip).limit(pageSize).exec(),
      this.tenantModel.countDocuments(searchParams).exec(),
    ]);
    const totalPages = Math.ceil(total / pageSize);
    const hasMore = pageNo < totalPages;
    return {
      pageNo: pageNo,
      pageSize: pageSize,
      hasMore: hasMore,
      total: total,
      rows: tenants,
    };
  }

  async update(
    _id: string,
    params: Partial<TenantSchemaNamespace.Meta>,
    userInfo: UserSessionData
  ): Promise<TenantSchemaNamespace.DataObject | undefined> {
    const updateResult = await this.tenantModel.findByIdAndUpdate(
      _id,
      DBFactoryUpdate<TenantSchemaNamespace.SchemaTypedef>({
        ...params,
        updateUser: new MongooseTypes.ObjectId(userInfo._id),
      })
    );
    return updateResult?.toObject();
  }
}
