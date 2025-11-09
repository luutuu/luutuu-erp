import client from '../app.client';

export interface PaymodeListItemDataType {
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

export type ListPaymodeParamsTypedef = {
  name?: string;
  enable?: boolean;
  isDefault?: boolean;
};
export const listPaymode = async (
  params?: Partial<PaginationConvention.SearchParams<ListPaymodeParamsTypedef>>
): Promise<PaginationConvention.PaginationResponseTypedef<PaymodeListItemDataType[]>> => {
  return client.get('/setting/paymode/list', { params: params }).then((response) => response.data);
};

export interface AddPaymodeParamsTypedef {
  name: string;
  manager: string; // 负责人
  contact: string; // 联系方式
  desc: string; // 产品描述
  tags: string[];
}
export const addPaymode = async (
  params: AddPaymodeParamsTypedef
): Promise<ApisResponseConvention<PaymodeListItemDataType>> => {
  return client
    .post('/setting/paymode/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdatePaymodeParamsTypedef extends Partial<AddPaymodeParamsTypedef> {
  _id: string;
}
export const updatePaymode = async (
  params: UpdatePaymodeParamsTypedef
): Promise<ApisResponseConvention<PaymodeListItemDataType>> => {
  return client
    .put('/setting/paymode/update', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface DeletePaymodeParamsTypedef {
  _id: string;
}
export const deletePaymode = async (
  params: DeletePaymodeParamsTypedef
): Promise<ApisResponseConvention<PaymodeListItemDataType>> => {
  return client
    .delete('/setting/paymode/delete', { params, customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};
