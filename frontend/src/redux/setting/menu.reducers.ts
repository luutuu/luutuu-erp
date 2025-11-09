import { PayloadAction } from '@reduxjs/toolkit';
import { MenuStateTypedef, MenuActionPayload } from './menu.slice';
import { storePersist } from '@/utils/storePersist';

export const onReadMenuStart = (state: MenuStateTypedef) => {
  state.loading = true;
  state.success = false;
  state.error = false;
};

export const onReadMenuSuccess = (state: MenuStateTypedef, action: PayloadAction<MenuActionPayload>) => {
  state.loading = false;
  state.success = true;
  state.error = false;
  state.data = action.payload.value;
};

export const onReadMenuError = (state: MenuStateTypedef) => {
  state.loading = false;
  state.success = false;
  state.error = true;
};

export const onSaveOrUpdateMenuStart = (state: MenuStateTypedef) => {
  state.createORUpdateLoading = true;
  state.createORUpdateSuccess = false;
  state.createORUpdateError = false;
};

export const onSaveOrUpdateMenuSuccess = (state: MenuStateTypedef) => {
  state.createORUpdateLoading = false;
  state.createORUpdateSuccess = true;
  state.createORUpdateError = false;
};

export const onSaveOrUpdateMenuError = (state: MenuStateTypedef) => {
  state.createORUpdateLoading = false;
  state.createORUpdateSuccess = false;
  state.createORUpdateError = true;
};

export const onReadUserMenuStart = (state: MenuStateTypedef) => {
  state.readUserMenuLoading = true;
  state.readUserMenuError = false;
  state.readUserMenuSuccess = false;
};

export const onReadUserMenuSuccess = (state: MenuStateTypedef, action: PayloadAction<MenuActionPayload>) => {
  state.readUserMenuLoading = false;
  state.readUserMenuError = false;
  state.readUserMenuSuccess = true;
  state.readUserMenuData = action.payload.value;
  storePersist.set('userMenu', action.payload.value);
};

export const onReadUserMenuError = (state: MenuStateTypedef) => {
  state.readUserMenuLoading = false;
  state.readUserMenuError = true;
  state.readUserMenuSuccess = false;
};
