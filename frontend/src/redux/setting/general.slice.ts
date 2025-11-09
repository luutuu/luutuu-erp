import { createSlice } from '@reduxjs/toolkit';
import * as reducers from './general.reducers';
import { SettingCategoryItemTypedef } from '@/apis/setting/general';
import { storePersist } from '@/utils/storePersist';

export const defaultCompanyInfoLogoUrl = 'https://lotso-ace.oss-cn-beijing.aliyuncs.com/company/logo_text.png';
export const defaultCompanyInfoName = '鹭途科技';
export const defaultCompanyInfoAddress = '郑州市高新区';
export type CategoryListItemDataType = SettingCategoryItemTypedef;
export interface GeneralStateTypedef {
  loadingCategory: boolean;
  dataCategory: CategoryListItemDataType[];
  settings: {
    [key: string]: any;
  };
}
export const allCategoryItem: CategoryListItemDataType = {
  _id: 'all',
  name: '全部',
  index: 0,
};
export const initialGeneralReducerState: GeneralStateTypedef = {
  loadingCategory: false,
  dataCategory: [],
  settings: storePersist.get('settings') || {
    company_info: {
      logo: defaultCompanyInfoLogoUrl,
      name: defaultCompanyInfoName,
      address: defaultCompanyInfoAddress,
    },
  },
};

const slice = createSlice({
  name: 'general',
  initialState: initialGeneralReducerState,
  reducers: reducers,
});

export const generalReducer = slice.reducer;
export const generalActions = slice.actions;
