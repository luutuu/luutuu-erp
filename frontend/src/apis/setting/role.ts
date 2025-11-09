import client from "../setting.client";
import successHandler from "../handlers/successHandler";
import errorHandler from "../handlers/errorHandler";

export type RoleListItemTypedef = {
  _id: string;
  name: string;
  permission: string[];
  createUser: string;
  updateUser: string;
  tenantId: string;
  desc: string;
  index?: number;
  enable: boolean; // 是否可用
  createtime: number; // 创建时间
  updatetime: number; // 更新时间
  deleteFlag: boolean; // 删除时间
  deletetime?: number; // 删除时间
}
export type RoleListResponseData = PaginationConvention.DataTypeDef<RoleListItemTypedef[]>

export const readRoleList = async (params: PaginationConvention.SearchParams<{ name?: string }>): Promise<
  ApisResponseConvention<RoleListResponseData>
> => {
  try {
    const response = await client.get<ResponseConvention<RoleListResponseData>>(
      "/setting/role/read",
      {
        params: params
      }
    );
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export const queryRoleByIds = async (params: { ids: string }): Promise<
  ApisResponseConvention<RoleListItemTypedef[]>
> => {
  try {
    const response = await client.get<ResponseConvention<RoleListItemTypedef[]>>(
      "/setting/role/queryByIds",
      {
        params: params
      }
    );
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface AddRoleParams {
  name: string;
  permission: string[];
  desc: string;
}
export const addRole = async (params: AddRoleParams) => {
  try {
    const response = await client.post<ResponseConvention<RoleListResponseData>>(
      "/setting/role/add",
      params
    );
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
}

export type UpdateRoleParams = Partial<AddRoleParams> & {
  _id: string
}
export const updateRole = async (params: UpdateRoleParams) => {
  try {
    const response = await client.post<ResponseConvention<RoleListResponseData>>(
      "/setting/role/update",
      params
    );
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
}

export type RemoveRoleParams = {
  _id: string
}
export const removeRole = async (params: RemoveRoleParams) => {
  try {
    const response = await client.post<ResponseConvention<RoleListResponseData>>(
      "/setting/role/remove",
      params
    );
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
}
