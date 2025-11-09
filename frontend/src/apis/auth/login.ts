import { AxiosResponse } from 'axios';
import errorHandler from '../handlers/errorHandler';
import successHandler from '../handlers/successHandler';
import apiClient from '../auth.client';
import appClient from '../app.client';

export interface LoginParams {
  phone: string;
  password: string;
  remember: boolean;
}
export interface LoginResponseData {
  phone: string;
  name: string;
  roleId: string;
  token: string;
  tenantId: string;
  isRoot: boolean;
  orgId: string;
  remember: boolean;
  _id: string;
}
export const login = async (data: LoginParams): Promise<any> => {
  try {
    const response: AxiosResponse<ResponseConvention<LoginResponseData>> = await apiClient.post('/login', data);
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export const logout = async (): Promise<undefined> => {
  try {
    const response: AxiosResponse<ResponseConvention<LoginResponseData>> = await appClient.get('/login/logout');
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return undefined;
  } catch (error: any) {
    return undefined;
  }
};
