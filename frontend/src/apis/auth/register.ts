import { AxiosResponse } from 'axios';
import apiClient from '../auth.client';
import successHandler from '../handlers/successHandler';
import errorHandler from '../handlers/errorHandler';

export interface CaptchaResult {
  id: string;
  backgroundImage: string; // base64格式的背景图
  sliderImage: string; // base64格式的滑块图
  sliderY: number;
}
export const getSmsCaptcha = async (): Promise<ResponseConvention<CaptchaResult>> => {
  try {
    const response: AxiosResponse<ResponseConvention<CaptchaResult>> = await apiClient.get('/login/sms/captcha');
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface SmsCaptchaParamsTypedef {
  id: string;
  x: string;
  phone: string;
}

export const smsCaptchaVerify = async (data: SmsCaptchaParamsTypedef): Promise<any> => {
  try {
    const response: AxiosResponse<ResponseConvention<{ success: boolean }>> = await apiClient.post(
      '/login/sms/captchaVerify',
      data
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

export const checkPhone = async (phone: string): Promise<ResponseConvention<{ success: boolean }>> => {
  try {
    const response: AxiosResponse<ResponseConvention<{ success: boolean }>> = await apiClient.get(
      `/login/checkPhone?phone=${phone}`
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

export interface RegisterParamsTypedef {
  name: string;
  phone: string;
  password: string;
  smsCode: string;
  password2: string;
  tenantId?: string;
  isRoot?: boolean;
}

export const onRegister = async (params: RegisterParamsTypedef): Promise<ResponseConvention<{ success: boolean }>> => {
  try {
    const response: AxiosResponse<ResponseConvention<{ success: boolean }>> = await apiClient.post(
      `/login/register`,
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
