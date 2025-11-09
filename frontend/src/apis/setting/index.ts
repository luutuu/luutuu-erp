import client from "../setting.client";
import successHandler from "../handlers/successHandler";
import errorHandler from "../handlers/errorHandler";
import { TenantPlanTypeEnum } from "./tenant";

export interface SettingResponseData {}

export const read = async (): Promise<ApisResponseConvention<SettingResponseData>> => {
  try {
    const response = await client.get<ResponseConvention<SettingResponseData>>("/setting");
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export const cleanMenuSession = async () => {
  try {
    const response = await client.get<ResponseConvention<SettingResponseData>>("/setting/menu/removeAllMenuSession");
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export enum MenuTypeEnum {
  BRANCH = "branch",
  LEAF = "leaf",
}
export type SystemMenuResponseData = {
  _id: string;
  name: string;
  type: MenuTypeEnum;
  pid: string;
  value: string;
  icon?: string;
  index: number;
  createUser: string;
  updateUser: string;
  enable: boolean; // 是否可用
  planAble: TenantPlanTypeEnum;
  createtime: number; // 创建时间
  updatetime: number; // 更新时间
  deleteFlag: boolean; // 删除时间
  deletetime?: number; // 删除时间
  children?: SystemMenuResponseData[];
};
export interface SystemMenuSearchParams {
  pid?: string;
  name?: string;
  value?: string;
}
export const readSystemMenu = async (
  params: SystemMenuSearchParams
): Promise<ResponseConvention<SystemMenuResponseData[]>> => {
  try {
    const response = await client.get<ResponseConvention<SystemMenuResponseData[]>>("/setting/menu/systemMenu", {
      params,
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

export const readUserMenu = async (): Promise<ResponseConvention<SystemMenuResponseData[]>> => {
  try {
    const response = await client.get<ResponseConvention<SystemMenuResponseData[]>>("/setting/menu/userMenu");
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export type CreateSystemMenuParams = {
  name: string;
  pid: string;
  value: string;
  icon?: string;
  type: MenuTypeEnum;
  index: number;
};
export const createSystemMenu = async (params: CreateSystemMenuParams) => {
  try {
    const response = await client.post<ResponseConvention<SystemMenuResponseData[]>>(
      "/setting/menu/addSystemMenu",
      params
    );
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
export const updateSystemMenu = async (params: CreateSystemMenuParams & { _id: string }) => {
  try {
    const response = await client.post<ResponseConvention<SystemMenuResponseData[]>>(
      "/setting/menu/updateSystemMenu",
      params
    );
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
export const removeSystemMenu = async (params: { _id: string }) => {
  try {
    const response = await client.post<ResponseConvention<SystemMenuResponseData[]>>(
      "/setting/menu/removeSystemMenu",
      params
    );
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
