import client from '../setting.client';
import successHandler from '../handlers/successHandler';
import errorHandler from '../handlers/errorHandler';

export interface ReadUserListByOrgIdParams {
  orgId?: string;
}
export interface UserItemTypedef {
  name: string;
  phone: string;
  roles: string[];
  enable: boolean;
  _id: string;
  orgId: string;
}
export const readUserListByOrgId = async (
  params: PaginationConvention.SearchParams<ReadUserListByOrgIdParams>
): Promise<PaginationConvention.PaginationResponseTypedef<UserItemTypedef[]>> => {
  try {
    const response = await client.get<PaginationConvention.PaginationResponseTypedef<UserItemTypedef[]>>('/user/list', {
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

export const queryUserByIds = async (ids: string): Promise<ResponseConvention<UserItemTypedef[]>> => {
  try {
    const response = await client.get<ResponseConvention<UserItemTypedef[]>>('/user/queryByIds', {
      params: {
        ids,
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

export interface AddUserParamsTypedef {
  orgId: string;
  name: string;
  phone: string;
  roles: string[];
}
export const onAddUser = async (params: AddUserParamsTypedef) => {
  try {
    const response = await client.post<ResponseConvention<UserItemTypedef>>('/user/add', params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
export interface UpdateUserParamsTypedef extends AddUserParamsTypedef {
  _id: string;
}
export const onUpdateUser = async (params: UpdateUserParamsTypedef) => {
  try {
    const response = await client.post<ResponseConvention<UserItemTypedef>>('/user/update', params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface DeleteUserParamsTypedef {
  _id: string;
}
export const onDeleteUser = async (params: DeleteUserParamsTypedef) => {
  try {
    const response = await client.delete<ResponseConvention<UserItemTypedef>>('/user/delete', {
      params: params,
    });
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
