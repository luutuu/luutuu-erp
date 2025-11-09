import { LoginParams, login as loginRequest, logout as logoutRequest } from '@/apis/auth/login';
import { AppDispatch } from '../store';
import { loginActions, LoginStateTypedef } from './login.slice';
import { onLogout } from '@/utils';

export const loginAction = (params: LoginParams) => async (dispatch: AppDispatch) => {
  dispatch(loginActions.onLoginStart());
  const response = await loginRequest(params);
  if (response.success === true) {
    const loginState: LoginStateTypedef = {
      user: response.data,
      isLoggedIn: true,
      isLoading: false,
      isSuccess: true,
    };
    window.localStorage.setItem('auth', JSON.stringify(loginState));
    window.localStorage.setItem('authToken', response.data.token);
    window.localStorage.removeItem('isLogout');
    dispatch(loginActions.onLoginSuccess({ value: response.data }));
  } else {
    dispatch(loginActions.onLoginFailure());
    throw response;
  }
};

export const onLogoutAction = () => async (dispatch: AppDispatch) => {
  dispatch(loginActions.onLogout());
  onLogout();
};

export const logoutAction = () => async (dispatch: AppDispatch) => {
  await logoutRequest();
  dispatch(onLogoutAction());
};
