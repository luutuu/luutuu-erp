import client from "../setting.client";
import successHandler from "../handlers/successHandler";
import errorHandler from "../handlers/errorHandler";

export type OrganizationResponseData = {
  _id: string;
  name: string;
  roles: string[];
  createUser: string;
  updateUser: string;
  tenantId: string;
  desc: string;
  pid: string;
  index?: number;
  enable: boolean; // 是否可用
  createtime: number; // 创建时间
  updatetime: number; // 更新时间
  deleteFlag: boolean; // 删除时间
  deletetime?: number; // 删除时间
  children: OrganizationResponseData[];
};

export type ReadOrgResponseData = OrganizationResponseData & {
  key: string;
  title: string;
}

export type ReadOrgParams = { name?: string };
export const readOrg = async (params: ReadOrgParams): Promise<
  ApisResponseConvention<ReadOrgResponseData[]>
> => {
  try {
    const response = await client.get<ResponseConvention<ReadOrgResponseData[]>>(
      "/setting/org/read",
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

export interface AddOrgParams {
  name: string;
  pid: string;
  roles: string[];
}
export const addOrg = async (
  data: AddOrgParams
): Promise<
  ApisResponseConvention<OrganizationResponseData>
> => {
  try {
    const response = await client.post<ResponseConvention<OrganizationResponseData>>(
      "/setting/org/add",
      data
    );
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    })
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
}

export interface UpdateOrgParams {
  _id: string;
  name: string;
  pid: string;
  roles: string[];
}
export const updateOrg = async (
  data: UpdateOrgParams
): Promise<
  ApisResponseConvention<OrganizationResponseData>
> => {
  try {
    const response = await client.post<ResponseConvention<OrganizationResponseData>>(
      "/setting/org/update",
      data
    );
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    })
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
}

export const deleteOrg = async (params: {
  _id: string;
}): Promise<
  ApisResponseConvention<OrganizationResponseData>
> => {
  try {
    const response = await client.delete<ResponseConvention<OrganizationResponseData>>(
      "/setting/org/delete",
      {
        params: params
      }
    );
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    })
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
}
