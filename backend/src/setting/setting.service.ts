import { Injectable } from '@nestjs/common';
import { SettingCategorySchemaNamespace, SettingSchemaNamespace } from './setting.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate, excludeEmptyValue } from 'src/_utils/schema.operation';
import { Types as MongooseTypes } from 'mongoose';
import { UserSessionData } from 'src/login/login.interface';

@Injectable()
export class SettingService {
  constructor(
    @InjectModel(SettingSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly settingModel: Model<SettingSchemaNamespace.Data>,

    @InjectModel(SettingCategorySchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly settingCategoryModel: Model<SettingCategorySchemaNamespace.Data>
  ) {}

  async addSetting(params: SettingSchemaNamespace.Meta): Promise<SettingSchemaNamespace.Data> {
    return this.settingModel.insertOne(DBFactoryAdd<SettingSchemaNamespace.SchemaTypedef>(params));
  }

  async updateSetting(
    settingId: string,
    params: Partial<SettingSchemaNamespace.SchemaTypedef>
  ): Promise<SettingSchemaNamespace.Data | null> {
    return this.settingModel.findByIdAndUpdate(
      settingId,
      DBFactoryUpdate<SettingSchemaNamespace.SchemaTypedef>(params)
    );
  }

  async removeSetting(id: string, user: UserSessionData): Promise<SettingSchemaNamespace.Data | null> {
    return this.settingModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<SettingSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(user._id),
      })
    );
  }

  async getSettingItemByKey(
    searchParams: Partial<SettingSchemaNamespace.SchemaTypedef>
  ): Promise<SettingSchemaNamespace.DataObject | null> {
    return this.settingModel.findOne(searchParams);
  }

  async listSetting(
    { pageNo = 1, pageSize = 10 }: Pagination.SearchParams,
    queryParams: Partial<SettingSchemaNamespace.Meta>
  ): Promise<Pagination.DataTypeDef<SettingSchemaNamespace.Data[]>> {
    const skip = (pageNo - 1) * pageSize;
    const searchParams = excludeEmptyValue({
      ...queryParams,
      name: queryParams.name ? { $regex: queryParams.name, $options: 'i' } : undefined,
      key: queryParams.key ? { $regex: queryParams.key, $options: 'i' } : undefined,
      deleteFlag: false,
    });

    // 使用分离查询优化内存使用
    const [dataResult, totalResult] = await Promise.all([
      this.settingModel.find(searchParams).skip(+skip).limit(+pageSize).exec(),
      this.settingModel.countDocuments(searchParams).exec(),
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

  async listCategory(tenantId: MongooseTypes.ObjectId): Promise<SettingCategorySchemaNamespace.Data[]> {
    return this.settingCategoryModel
      .find({
        tenantId,
        deleteFlag: false,
        enable: true,
      })
      .sort({ index: 1 });
  }

  async insertSetting(params: SettingSchemaNamespace.Meta): Promise<SettingSchemaNamespace.Data> {
    return this.settingModel.insertOne(DBFactoryAdd<SettingSchemaNamespace.SchemaTypedef>(params));
  }

  async insertCategory(params: SettingCategorySchemaNamespace.Meta): Promise<SettingCategorySchemaNamespace.Data> {
    return this.settingCategoryModel.insertOne(DBFactoryAdd<SettingCategorySchemaNamespace.SchemaTypedef>(params));
  }

  async updateSettingCategory(
    id: string,
    params: Partial<SettingCategorySchemaNamespace.SchemaTypedef>
  ): Promise<SettingCategorySchemaNamespace.Data | null> {
    return this.settingCategoryModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<SettingCategorySchemaNamespace.SchemaTypedef>(params)
    );
  }

  async removeSettingCategory(id: string, user: UserSessionData): Promise<SettingSchemaNamespace.Data | null> {
    await this.settingModel.updateMany(
      { categoryId: new MongooseTypes.ObjectId(id) },
      {
        $unset: {
          categoryId: '',
        },
        $set: DBFactoryUpdate<SettingSchemaNamespace.SchemaTypedef>({
          updateUser: new MongooseTypes.ObjectId(user._id),
        }),
      }
    );
    return this.settingCategoryModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<SettingSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(user._id),
      })
    );
  }
}
