import {
  checkPhone,
  getSmsCaptcha,
  onRegister,
  RegisterParamsTypedef,
  SmsCaptchaParamsTypedef,
  smsCaptchaVerify,
} from '@/apis/auth/register';
import { AppDispatch } from '../store';
import { registerActions } from './register.slice';

export const getSmsCaptchaAction = () => async (dispatch: AppDispatch) => {
  dispatch(registerActions.onChangeFieldValue({ field: 'smsCaptchaLoading', value: true }));
  try {
    const response = await getSmsCaptcha();
    if (!response.data) throw response;
    return response.data;
  } finally {
    dispatch(registerActions.onChangeFieldValue({ field: 'smsCaptchaLoading', value: false }));
  }
};

export const smsCaptchaVerifyAction = (data: SmsCaptchaParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(registerActions.onChangeFieldValue({ field: 'smsCaptchaLoading', value: true }));
  try {
    const response = await smsCaptchaVerify(data);
    return response;
  } finally {
    dispatch(registerActions.onChangeFieldValue({ field: 'smsCaptchaLoading', value: false }));
  }
};

export const onRegisterCheckPhoneAction = (phone: string) => async (dispatch: AppDispatch) => {
  dispatch(registerActions.onChangeFieldValue({ field: 'loading', value: true }));
  try {
    const response = await checkPhone(phone);
    return response;
  } finally {
    dispatch(registerActions.onChangeFieldValue({ field: 'loading', value: false }));
  }
};

export const toRegisterAction = (params: RegisterParamsTypedef) => async (dispatch: AppDispatch) => {
  dispatch(registerActions.onChangeFieldValue({ field: 'loading', value: true }));
  try {
    const response = await onRegister(params);
    return response;
  } finally {
    dispatch(registerActions.onChangeFieldValue({ field: 'loading', value: false }));
  }
};
