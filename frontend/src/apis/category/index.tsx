import client from '../app.client';

export interface CategoryListItemDataType {
  _id: string;
  name: string;
  color: string;
  belongTo: string;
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

export const queryCategoryByIds = async (params?: {
  _ids: string;
}): Promise<ResponseConvention<CategoryListItemDataType[]>> => {
  return client.get('/business/category/queryByIds', { params: params }).then((response) => response.data);
};

export type ListCategoryParamsTypedef = {
  _id?: string;
  name?: string;
  enable?: boolean;
  belongTo?: string;
};
export const listCategory = async (
  params?: Partial<PaginationConvention.SearchParams<ListCategoryParamsTypedef>>
): Promise<PaginationConvention.PaginationResponseTypedef<CategoryListItemDataType[]>> => {
  return client.get('/business/category/list', { params: params }).then((response) => response.data);
};

export interface AddCategoryParamsTypedef {
  name: string;
  desc: string; // 联系方式
  belongTo: string;
}
export const addCategory = async (
  params: AddCategoryParamsTypedef
): Promise<ApisResponseConvention<CategoryListItemDataType>> => {
  return client
    .post('/business/category/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdateCategoryParamsTypedef extends Partial<AddCategoryParamsTypedef> {
  _id: string;
}
export const updateCategory = async (
  params: UpdateCategoryParamsTypedef
): Promise<ApisResponseConvention<CategoryListItemDataType>> => {
  return client
    .put('/business/category/update', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface DeleteCategoryParamsTypedef {
  _id: string;
}
export const deleteCategory = async (
  params: DeleteCategoryParamsTypedef
): Promise<ApisResponseConvention<CategoryListItemDataType>> => {
  return client
    .delete('/business/category/delete', { params, customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};
