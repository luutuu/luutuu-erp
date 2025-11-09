import client from '../setting.client';
import successHandler from '../handlers/successHandler';
import errorHandler from '../handlers/errorHandler';

export interface SettingCategoryItemTypedef {
  _id: string;
  name: string;
  index: number;
}

export const listCategory = async (): Promise<ApisResponseConvention<SettingCategoryItemTypedef[]>> => {
  try {
    const response = await client.get('/setting/listCategory');
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface AddCategoryParams {
  name: string;
  index: number;
}
export const createCategory = async (params: AddCategoryParams) => {
  try {
    const response = await client.post('/setting/addCategory', params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface UpdateCategoryParams extends AddCategoryParams {
  _id: string;
}
export const updateCategory = async (params: UpdateCategoryParams) => {
  try {
    const response = await client.put('/setting/updateCategory', params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface DeleteSettingCategoryParams {
  _id: string;
}
export const deleteSettingCategory = async (params: DeleteSettingCategoryParams) => {
  try {
    const response = await client.delete('/setting/deleteCategory', {
      params: params,
    });
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
};

export enum SettingValueTypeEnum {
  STRING,
  NUMBER,
  BOOLEAN,
  DATE,
  OBJECT,
  ARRAY,
}
export const SettingValueLabelMap = {
  [SettingValueTypeEnum.STRING]: 'string',
  [SettingValueTypeEnum.NUMBER]: 'number',
  [SettingValueTypeEnum.BOOLEAN]: 'boolean',
  [SettingValueTypeEnum.DATE]: 'date',
  [SettingValueTypeEnum.OBJECT]: 'object',
  [SettingValueTypeEnum.ARRAY]: 'array',
};
export interface SettingItemTypedef {
  _id: string;
  name: string;
  key: string;
  type: SettingValueTypeEnum;
  value: string;
  desc: string;
  categoryId: string;
  tenantId: string;
  createUser: string;
  updateUser: string;
  enable: boolean; // 是否可用
  createtime: number; // 创建时间
  updatetime: number; // 更新时间
  deleteFlag: boolean; // 删除时间
  deletetime?: number; // 删除时间
}
export type ListSettingsQueryParams = {
  name?: string;
  key?: string;
  categoryId?: string;
};
export const listSettings = async (
  params: PaginationConvention.SearchParams<ListSettingsQueryParams>
): Promise<PaginationConvention.PaginationResponseTypedef<SettingItemTypedef[]>> => {
  try {
    const response = await client.get('/setting/list', {
      params: params,
    });
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export const getSettingItemByKey = async (key: string): Promise<ResponseConvention<SettingItemTypedef>> => {
  try {
    const response = await client.get('/setting/getItemByKey', {
      params: {
        key: key,
      },
    });
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface AddSettingItemParams {
  name: string;
  key: string;
  value: string;
  type: SettingValueTypeEnum;
  desc: string;
  categoryId?: string;
  enable: boolean;
}
export const createSettingItem = async (params: AddSettingItemParams) => {
  try {
    const response = await client.post('/setting/add', params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
};

export interface UpdateSettingItemParams extends AddSettingItemParams {
  _id: string;
}
export const updateSettingItem = async (params: UpdateSettingItemParams) => {
  try {
    const response = await client.put('/setting/update', params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
};

export interface DeleteSettingItemParams {
  _id: string;
}
export const deleteSettingItem = async (params: DeleteSettingItemParams) => {
  try {
    const response = await client.delete('/setting/delete', {
      params: params,
    });
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
};
