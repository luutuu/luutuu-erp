import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { RoleSchemaNamespace } from './role.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate } from 'src/_utils/schema.operation';
import { ReadRoleListParamsDto, UpdateRoleParamsDto } from './role.interface';
import { Types as MongooseTypes } from 'mongoose';
import { UserSessionData } from 'src/login/login.interface';
import { OrgService } from '../org/org.service';
import { UserService } from '../../user/user.service';

@Injectable()
export class RoleService {
  constructor(
    @InjectModel(RoleSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly roleModel: Model<RoleSchemaNamespace.Data>
  ) {}

  async listRole(
    params: Partial<RoleSchemaNamespace.Meta> & ReadRoleListParamsDto
  ): Promise<Pagination.DataTypeDef<RoleSchemaNamespace.Data[]>> {
    const { pageNo = 1, pageSize = 10, name, tenantId } = params;
    const skip = (pageNo - 1) * pageSize;
    const searchParams = {
      deleteFlag: false,
    };
    if (name) searchParams['name'] = new RegExp(name, 'i');
    if (tenantId) searchParams['tenantId'] = tenantId;
    const [tenants, total] = await Promise.all([
      this.roleModel.find(searchParams).skip(skip).limit(pageSize).exec(),
      this.roleModel.countDocuments(searchParams).exec(),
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

  async queryRoleByIds(ids: string[]): Promise<RoleSchemaNamespace.Data[]> {
    return this.roleModel.find<RoleSchemaNamespace.Data>({
      _id: {
        $in: ids.map((item) => new MongooseTypes.ObjectId(item)),
      },
    });
  }

  async queryRoleByNames(names: string[]): Promise<RoleSchemaNamespace.Data[]> {
    return this.roleModel.find<RoleSchemaNamespace.Data>({
      value: {
        $in: names,
      },
    });
  }

  async insert(params: RoleSchemaNamespace.Meta): Promise<RoleSchemaNamespace.Data> {
    return this.roleModel.insertOne(DBFactoryAdd<RoleSchemaNamespace.SchemaTypedef>(params));
  }

  async update(
    id: MongooseTypes.ObjectId,
    params: UpdateRoleParamsDto,
    updateUser: UserSessionData
  ): Promise<RoleSchemaNamespace.Data | null> {
    return this.roleModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<RoleSchemaNamespace.SchemaTypedef>({
        ...params,
        updateUser: new MongooseTypes.ObjectId(updateUser._id),
      })
    );
  }

  async remove(
    id: MongooseTypes.ObjectId,
    removeUser: MongooseTypes.ObjectId
  ): Promise<RoleSchemaNamespace.Data | null> {
    return this.roleModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<RoleSchemaNamespace.SchemaTypedef>({
        updateUser: removeUser,
      })
    );
  }

  async get() {
    return this.roleModel.find({
      enable: true,
      deleteFlag: false,
    });
  }
}
