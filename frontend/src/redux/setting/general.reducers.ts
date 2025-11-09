import { PayloadAction } from '@reduxjs/toolkit';
import { allCategoryItem, CategoryListItemDataType, GeneralStateTypedef } from './general.slice';
import { SettingItemTypedef } from '@/apis/setting/general';
import { storePersist } from '@/utils/storePersist';

export interface CategoryActionPayload {
  value: CategoryListItemDataType[];
}

export const onReadCategoryStart = (state: GeneralStateTypedef) => {
  state.loadingCategory = true;
};

export const onReadCategorySuccess = (state: GeneralStateTypedef, action: PayloadAction<CategoryActionPayload>) => {
  state.loadingCategory = false;
  state.dataCategory = [allCategoryItem, ...action.payload.value];
};

export const onReadCategoryError = (state: GeneralStateTypedef) => {
  state.loadingCategory = false;
};

export const onReadSettingItemSuccess = (
  state: GeneralStateTypedef,
  action: PayloadAction<{ key: string; value: SettingItemTypedef }>
) => {
  console.log(`Get setting item success！ key: ${action.payload.key}, value: ${action.payload.value}`);
  state.settings[action.payload.key] = action.payload.value;
  storePersist.set('settings', state.settings);
};

export const onReadSettingsSuccess = (
  state: GeneralStateTypedef,
  action: PayloadAction<{ [key: string]: SettingItemTypedef | undefined }>
) => {
  Object.keys(action.payload).forEach((item) => {
    if (action.payload[item]) {
      state.settings[item] = action.payload[item];
    }
  });
  storePersist.set('settings', state.settings);
};
