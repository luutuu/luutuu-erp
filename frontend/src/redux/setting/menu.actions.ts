import {
  createSystemMenu,
  CreateSystemMenuParams,
  readSystemMenu,
  readUserMenu,
  removeSystemMenu,
  SystemMenuSearchParams,
  updateSystemMenu,
} from '@/apis/setting';
import { menuActions } from './menu.slice';
import { AppDispatch } from '../store';

export const readSystemMenuAction = (searchParams?: SystemMenuSearchParams) => async (dispatch: AppDispatch) => {
  dispatch(menuActions.onReadMenuStart());
  const response = await readSystemMenu(searchParams || {});
  if (response.success) {
    const menuList = response.data || [];
    dispatch(menuActions.onReadMenuSuccess({ value: menuList }));
    return menuList;
  } else {
    dispatch(menuActions.onReadMenuError());
  }
};
export const createSystemMenuAction = (createParams: CreateSystemMenuParams) => async (dispatch: AppDispatch) => {
  dispatch(menuActions.onSaveOrUpdateMenuStart());
  const response = await createSystemMenu(createParams);
  if (response.success) {
    dispatch(menuActions.onSaveOrUpdateMenuSuccess());
  } else {
    dispatch(menuActions.onSaveOrUpdateMenuError());
    throw response;
  }
};

export const updateSystemMenuAction =
  (updateParams: CreateSystemMenuParams & { _id: string }) => async (dispatch: AppDispatch) => {
    dispatch(menuActions.onSaveOrUpdateMenuStart());
    const response = await updateSystemMenu(updateParams);
    if (response.success) {
      dispatch(menuActions.onSaveOrUpdateMenuSuccess());
    } else {
      dispatch(menuActions.onSaveOrUpdateMenuError());
      throw response;
    }
  };

export const removeSystemMenuAction = (params: { _id: string }) => async (dispatch: AppDispatch) => {
  dispatch(menuActions.onSaveOrUpdateMenuStart());
  const response = await removeSystemMenu(params);
  if (response.success) {
    dispatch(menuActions.onSaveOrUpdateMenuSuccess());
  } else {
    dispatch(menuActions.onSaveOrUpdateMenuError());
    throw response;
  }
};

export const readUserMenuAction = () => async (dispatch: AppDispatch) => {
  dispatch(menuActions.onReadUserMenuStart());
  const response = await readUserMenu();
  if (response.success && response.data) {
    dispatch(menuActions.onReadUserMenuSuccess({ value: response.data }));
    return response.data;
  } else {
    dispatch(menuActions.onReadUserMenuError());
    throw response;
  }
};
