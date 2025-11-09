import client from '../app.client';

// 客户类型，个人还是公司
export enum CustomerTypeEnum {
  PERSONAL,
  COMPANY,
}
export const CustomerTypeObject = {
  [CustomerTypeEnum.PERSONAL]: '个人',
  [CustomerTypeEnum.COMPANY]: '公司',
};
export enum CustomerContractTypeEnum {
  PHONE,
  WECHAT,
  QQ,
  EMAIL,
  OTHER,
}
export const CustomerContractTypeObject = {
  [CustomerContractTypeEnum.PHONE]: '手机',
  [CustomerContractTypeEnum.WECHAT]: '微信',
  [CustomerContractTypeEnum.QQ]: 'QQ',
  [CustomerContractTypeEnum.EMAIL]: '邮箱',
  [CustomerContractTypeEnum.OTHER]: '其他',
};
// 客户状态，正式客户还是非正式客户
export enum CustomerStatusEnum {
  FORMAL, // 正式客户
  INFORMAL, // 非正式客户(潜在客户)
}

export interface CustomerListItemDataType {
  _id: string;
  name: string;
  type: CustomerTypeEnum;
  manager: string; // 负责人
  managerName: string;
  contactType: CustomerContractTypeEnum; // 联系类型
  status: CustomerStatusEnum; // 客户状态，正式客户还是非正式客户
  contact: string; // 联系方式
  desc: string; // 产品描述
  tags: {
    _id: string;
    name: string;
    color: string;
  }[];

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

export const customerCollect = (): Promise<
  ResponseConvention<{
    // 正式客户数（未被删除）
    customerTotal: number;
    // 潜在客户数（未被删除）
    potentialTotal: number;
    // 个人正式客户（且未被删除）
    customerPersonal: number;
    // 公司正式客户（且未被删除）
    customerCompany: number;
    // 个人潜在客户（且未被删除）
    potentialPersonal: number;
    // 公司潜在客户（且未被删除）
    potentialCompany: number;
    // 被删除的潜在客户
    potentialDeleted: number;
    // 被删除的正式客户
    customerDeleted: number;
  }>
> => {
  return client.get('/business/customer/dashboard/collect').then((response) => response.data);
};

export type ListCustomerParamsTypedef = {
  name?: string;
  enable?: boolean;
};
export type ListCustomerPageParamsTypedef = Partial<PaginationConvention.SearchParams<ListCustomerParamsTypedef>> & {
  status: CustomerStatusEnum;
};
export const listCustomer = async (
  params?: ListCustomerPageParamsTypedef
): Promise<PaginationConvention.PaginationResponseTypedef<CustomerListItemDataType[]>> => {
  return client.get('/business/customer/list', { params: params }).then((response) => response.data);
};

export interface AddCustomerParamsTypedef {
  name: string;
  type: CustomerTypeEnum;
  manager: string; // 负责人
  contactType: CustomerContractTypeEnum; // 联系类型
  status: CustomerStatusEnum; // 客户状态，正式客户还是非正式客户
  contact: string; // 联系方式
  desc: string; // 产品描述
  tags: string[];
}
export const addCustomer = async (
  params: AddCustomerParamsTypedef
): Promise<ApisResponseConvention<CustomerListItemDataType>> => {
  return client
    .post('/business/customer/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdateCustomerParamsTypedef extends Partial<AddCustomerParamsTypedef> {
  _id: string;
}
export const updateCustomer = async (
  params: UpdateCustomerParamsTypedef
): Promise<ApisResponseConvention<CustomerListItemDataType>> => {
  return client
    .put('/business/customer/update', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface DeleteCustomerParamsTypedef {
  _id: string;
}
export const deleteCustomer = async (
  params: DeleteCustomerParamsTypedef
): Promise<ApisResponseConvention<CustomerListItemDataType>> => {
  return client
    .delete('/business/customer/delete', { params, customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};
