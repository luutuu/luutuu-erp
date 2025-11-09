import client from '../app.client';

export enum SupplierContractTypeEnum {
  PHONE,
  WECHAT,
  QQ,
  EMAIL,
  OTHER,
}
export const SupplierContractTypeObject = {
  [SupplierContractTypeEnum.PHONE]: '手机',
  [SupplierContractTypeEnum.WECHAT]: '微信',
  [SupplierContractTypeEnum.QQ]: 'QQ',
  [SupplierContractTypeEnum.EMAIL]: '邮箱',
  [SupplierContractTypeEnum.OTHER]: '其他',
};
export interface SupplierListItemDataType {
  _id: string;
  name: string;
  manager: string; // 负责人
  managerName: string;
  contactUser: string; // 联系人
  contactType: SupplierContractTypeEnum; // 联系类型
  contact: string; // 联系方式
  desc: string; // 联系方式
  projectId: string;
  tenantId: string;
  createUser: string;
  updateUser: string;
  enable: boolean; // 是否可用
  createtime: number; // 创建时间
  updatetime: number; // 更新时间
  deleteFlag: boolean; // 删除时间
  deletetime?: number; // 删除时间
}

export const querySupplierByIds = async (params?: {
  _ids: string;
}): Promise<ResponseConvention<SupplierListItemDataType[]>> => {
  return client.get('/supplier/queryByIds', { params: params }).then((response) => response.data);
};

export type ListSupplierParamsTypedef = {
  name?: string;
  enable?: boolean;
};
export const listSupplier = async (
  params: PaginationConvention.SearchParams<ListSupplierParamsTypedef>
): Promise<PaginationConvention.PaginationResponseTypedef<SupplierListItemDataType[]>> => {
  return client.get('/supplier/list', { params: params }).then((response) => response.data);
};

export interface AddSupplierParamsTypedef {
  name: string;
  manager: string; // 负责人
  contactUser: string; // 联系人
  contactType: SupplierContractTypeEnum; // 联系类型
  contact: string; // 联系方式
  desc: string; // 联系方式
}
export const addSupplier = async (
  params: AddSupplierParamsTypedef
): Promise<ApisResponseConvention<SupplierListItemDataType>> => {
  return client
    .post('/supplier/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdateSupplierParamsTypedef extends AddSupplierParamsTypedef {
  _id: string;
}
export const updateSupplier = async (
  params: UpdateSupplierParamsTypedef
): Promise<ApisResponseConvention<SupplierListItemDataType>> => {
  return client.put('/supplier/update', params).then((response) => response.data);
};

export interface RemoveSupplierParamsTypedef {
  _id: string;
}
export const removeSupplier = async (
  params: RemoveSupplierParamsTypedef
): Promise<ApisResponseConvention<SupplierListItemDataType>> => {
  return client
    .delete('/supplier/delete', { params, customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};
