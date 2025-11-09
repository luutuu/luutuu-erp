import { Injectable } from '@nestjs/common';
import { ProjectSchemaNamespace } from './project.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate, excludeEmptyValue } from 'src/_utils/schema.operation';
import { UserSessionData } from 'src/login/login.interface';
import { Types as MongooseTypes } from 'mongoose';
import { PermissionType } from './project.interface';

@Injectable()
export class ProjectService {
  constructor(
    @InjectModel(ProjectSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly projectModel: Model<ProjectSchemaNamespace.Data>
  ) {}

  async list(
    { pageNo = 1, pageSize = 10 }: Pagination.SearchParams,
    queryParams: Partial<ProjectSchemaNamespace.Meta>
  ): Promise<Pagination.DataTypeDef<ProjectSchemaNamespace.Data[]>> {
    const skip = (pageNo - 1) * pageSize;
    // todo 添加模糊查询
    const searchParams = excludeEmptyValue({
      ...queryParams,
      name: queryParams.name ? { $regex: queryParams.name, $options: 'i' } : undefined,
      deleteFlag: false,
    });

    // 使用分离查询优化内存使用
    const [dataResult, totalResult] = await Promise.all([
      this.projectModel
        .find(searchParams)
        .sort({ index: 1, createtime: -1 }) // 默认按创建时间倒序排列
        .skip(+skip)
        .limit(+pageSize)
        .exec(),
      this.projectModel.countDocuments(searchParams).exec(),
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

  async listByUserAndOrgs(user: UserSessionData, orgs: string[]) {
    return await this.projectModel
      .find({
        $or: [
          { permissions: { $elemMatch: { type: PermissionType.USER, userId: user._id } } },
          {
            permissions: {
              $elemMatch: {
                type: PermissionType.ORG,
                orgId: { $in: orgs.map((item) => new MongooseTypes.ObjectId(item)) },
              },
            },
          },
        ],
        deleteFlag: false,
        enable: true,
      })
      .sort({ index: 1 });
  }

  async insert(
    params: Partial<SchemaNamespace.DefaultSchemaClass> & ProjectSchemaNamespace.Meta
  ): Promise<ProjectSchemaNamespace.Data> {
    return this.projectModel.insertOne(DBFactoryAdd<ProjectSchemaNamespace.SchemaTypedef>(params));
  }

  async update(
    id: string,
    params: Partial<ProjectSchemaNamespace.SchemaTypedef>
  ): Promise<ProjectSchemaNamespace.Data | null> {
    return this.projectModel.findByIdAndUpdate(id, DBFactoryUpdate<ProjectSchemaNamespace.SchemaTypedef>(params));
  }

  async delete(id: string, userInfo: UserSessionData) {
    return this.projectModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<ProjectSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(userInfo._id),
      })
    );
  }

  async findById(id: string) {
    return this.projectModel.findById(id);
  }
}
