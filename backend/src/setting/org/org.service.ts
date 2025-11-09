import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types as MongooseTypes } from 'mongoose';
import { OrgSchemaNamespace } from './org.schema';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate } from 'src/_utils/schema.operation';
import { OrgTreeDataType, ReadOrgParamsDto } from './org.interface';
import { UserSessionData } from 'src/login/login.interface';

@Injectable()
export class OrgService {
  constructor(
    @InjectModel(OrgSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly orgModel: Model<OrgSchemaNamespace.Data>
  ) {}

  async read(params: ReadOrgParamsDto, user: UserSessionData): Promise<OrgTreeDataType[] | undefined> {
    return this.getTreeData(user.tenantId);
  }

  async queryById(orgId: string): Promise<OrgSchemaNamespace.DataObject | undefined> {
    const result = await this.orgModel.findById(orgId, {
      deleteFlag: false,
    });
    return result?.toObject();
  }

  async queryByPid(orgId: string) {
    return this.orgModel.find({
      pid: orgId,
      deleteFlag: false,
    });
  }

  async getOrgPathByPid(id: string, rootPid: string) {
    if (id === rootPid) return id;
    const orgPath = [id];
    const findPid = async (id: string) => {
      const currentItem = await this.orgModel.findById(id, { pid: 1 });
      if (!currentItem) return;
      orgPath.unshift(currentItem.pid.toString());
      if (currentItem.pid.toString() !== rootPid) {
        return findPid(currentItem.pid.toString());
      }
    };
    return orgPath.join('|');
  }

  async getTreeData(pid: string): Promise<OrgTreeDataType[] | undefined> {
    const treeList = await this.orgModel.find<OrgSchemaNamespace.Data>({ pid, enable: true, deleteFlag: false });
    if (treeList.length) {
      return Promise.all(
        treeList.map(
          async (item) =>
            ({
              ...item.toObject(),
              key: item._id.toString(),
              title: item.name,
              children: await this.getTreeData(item._id.toString()),
            }) as OrgTreeDataType
        )
      );
    } else {
      return undefined;
    }
  }

  update(id: string, params: Partial<OrgSchemaNamespace.Data>): Promise<OrgSchemaNamespace.Data | null> {
    return this.orgModel.findOneAndUpdate(
      { _id: new MongooseTypes.ObjectId(id) },
      DBFactoryUpdate<OrgSchemaNamespace.SchemaTypedef>(params)
    );
  }

  insert(params: OrgSchemaNamespace.Meta): Promise<OrgSchemaNamespace.Data> {
    return this.orgModel.insertOne(DBFactoryAdd<OrgSchemaNamespace.SchemaTypedef>(params));
  }

  delete(id: string, handleUser: UserSessionData): Promise<OrgSchemaNamespace.Data | null> {
    return this.orgModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<OrgSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(handleUser._id),
      })
    );
  }

  async queryOrgCountByRole(roleId: MongooseTypes.ObjectId, tenantId: MongooseTypes.ObjectId): Promise<number> {
    return this.orgModel.countDocuments({
      tenantId: tenantId,
      roles: { $in: [roleId] },
    });
  }
}
