import {
  AddCategoryParams,
  createCategory,
  deleteSettingCategory,
  DeleteSettingCategoryParams,
  getSettingItemByKey,
  listCategory,
  updateCategory,
  UpdateCategoryParams,
} from '@/apis/setting/general';
import { AppDispatch, AppGetState } from '../store';
import { generalActions } from './general.slice';
import { selectGeneral } from '.';

export const readSettingCategoryAction = () => async (dispatch: AppDispatch) => {
  dispatch(generalActions.onReadCategoryStart());
  const response = await listCategory();
  if (response.success && response.data) {
    dispatch(generalActions.onReadCategorySuccess({ value: response.data }));
    return response.data;
  } else {
    dispatch(generalActions.onReadCategoryError());
    throw response;
  }
};

export const addCategoryAction = (params: AddCategoryParams) => async (dispatch: AppDispatch) => {
  const response = await createCategory(params);
  if (response.success) {
    dispatch(readSettingCategoryAction());
    return response.data;
  } else {
    throw response;
  }
};

export const updateCategoryAction = (params: UpdateCategoryParams) => async (dispatch: AppDispatch) => {
  const response = await updateCategory(params);
  if (response.success) {
    dispatch(readSettingCategoryAction());
    return response.data;
  } else {
    throw response;
  }
};

export const deleteCategoryAction = (params: DeleteSettingCategoryParams) => async (dispatch: AppDispatch) => {
  const response = await deleteSettingCategory(params);
  if (response.success) {
    dispatch(readSettingCategoryAction());
    return response.data;
  } else {
    throw response;
  }
};

export const getSettingItemByKeyAction = (key: string) => async (dispatch: AppDispatch, getState: AppGetState) => {
  const pageState = selectGeneral(getState());
  if (pageState.settings[key]) {
    return pageState.settings[key];
  }
  try {
    const response = await getSettingItemByKey(key);
    if (response.data) {
      dispatch(generalActions.onReadSettingItemSuccess({ key, value: response.data }));
    } else {
      throw response;
    }
  } catch (e) {
    console.error(e);
    return undefined;
  }
};
