import { Injectable } from '@nestjs/common';
import { UserSchemaNamespace } from './user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types as MongooseTypes } from 'mongoose';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate, excludeEmptyValue } from 'src/_utils/schema.operation';
import { UserSessionData } from 'src/login/login.interface';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(UserSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly userModel: Model<UserSchemaNamespace.Data>
  ) {}

  async listUser(
    queryParams: Pagination.SearchParams<Partial<UserSchemaNamespace.DataObject>>
  ): Promise<Pagination.DataTypeDef<UserSchemaNamespace.DataObject[]>> {
    const { pageNo = 1, pageSize = 10, name, phone, orgId, tenantId } = queryParams;
    const skip = (pageNo - 1) * pageSize;
    const searchParams = excludeEmptyValue({
      tenantId: tenantId,
      deleteFlag: false,
      name: name ? new RegExp(name, 'i') : undefined,
      phone,
      orgId: orgId ? new MongooseTypes.ObjectId(orgId) : undefined,
    });

    // 使用分离查询优化内存使用
    const [dataResult, totalResult] = await Promise.all([
      this.userModel.find(searchParams).skip(+skip).limit(+pageSize).select('-password -salt -__v').exec(),
      this.userModel.countDocuments(searchParams).exec(),
    ]);

    const users = dataResult;
    const total = totalResult;
    const totalPages = Math.ceil(total / pageSize);
    const hasMore = pageNo < totalPages;
    return {
      pageNo: +pageNo,
      pageSize: +pageSize,
      hasMore: hasMore,
      total: total,
      rows: users,
    };
  }

  async findOneById(id: string): Promise<UserSchemaNamespace.Data | null> {
    return this.userModel.findOne({
      _id: id,
      deleteFlag: false,
    });
  }

  async findOneByPhone(phone: string): Promise<UserSchemaNamespace.Data | null> {
    return this.userModel.findOne({
      phone,
      deleteFlag: false,
    });
  }

  async findOneByEmail(email: string): Promise<UserSchemaNamespace.Data | null> {
    return this.userModel.findOne({
      email,
      deleteFlag: false,
    });
  }

  async update(userId: string, userMeta: Partial<UserSchemaNamespace.Data>) {
    return this.userModel.findByIdAndUpdate(userId, DBFactoryUpdate<UserSchemaNamespace.SchemaTypedef>(userMeta));
  }

  async delete(userId: string, handleUser: UserSessionData) {
    return this.userModel.findByIdAndUpdate(
      userId,
      DBFactoryRemove<UserSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(handleUser._id),
      })
    );
  }

  async insert(userMeta: UserSchemaNamespace.Meta): Promise<UserSchemaNamespace.Data> {
    // 添加用户到表中
    return await this.userModel.insertOne(DBFactoryAdd<UserSchemaNamespace.SchemaTypedef>(userMeta));
  }

  async queryUserCountByRole(roleId: MongooseTypes.ObjectId, tenantId: MongooseTypes.ObjectId): Promise<number> {
    return this.userModel.countDocuments({
      tenantId: tenantId,
      roles: { $in: [roleId] },
    });
  }

  async findByOrgId(orgId: string) {
    return this.userModel.find({
      orgId,
      deleteFlag: false,
    });
  }

  async queryByIds(
    ids: string[],
    exclude?: Partial<{ [key in keyof UserSchemaNamespace.DataObject]: 0 | 1 }>
  ): Promise<UserSchemaNamespace.Data[]> {
    return this.userModel.find(
      {
        _id: { $in: ids },
      },
      exclude || { password: 0, salt: 0 }
    );
  }
}
