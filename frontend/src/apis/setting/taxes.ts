import client from '../app.client';

export interface TaxesListItemDataType {
  _id: string;

  name: string;
  value: string;
  desc: string;
  isDefault: boolean;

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

export type ListTaxesParamsTypedef = {
  name?: string;
  enable?: boolean;
  isDefault?: boolean;
};
export const listTaxes = async (
  params?: Partial<PaginationConvention.SearchParams<ListTaxesParamsTypedef>>
): Promise<PaginationConvention.PaginationResponseTypedef<TaxesListItemDataType[]>> => {
  return client.get('/setting/taxes/list', { params: params }).then((response) => response.data);
};

export interface AddTaxesParamsTypedef {
  name: string;
  manager: string; // 负责人
  contact: string; // 联系方式
  desc: string; // 产品描述
  tags: string[];
}
export const addTaxes = async (
  params: AddTaxesParamsTypedef
): Promise<ApisResponseConvention<TaxesListItemDataType>> => {
  return client
    .post('/setting/taxes/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdateTaxesParamsTypedef extends Partial<AddTaxesParamsTypedef> {
  _id: string;
}
export const updateTaxes = async (
  params: UpdateTaxesParamsTypedef
): Promise<ApisResponseConvention<TaxesListItemDataType>> => {
  return client
    .put('/setting/taxes/update', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface DeleteTaxesParamsTypedef {
  _id: string;
}
export const deleteTaxes = async (
  params: DeleteTaxesParamsTypedef
): Promise<ApisResponseConvention<TaxesListItemDataType>> => {
  return client
    .delete('/setting/taxes/delete', { params, customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};
