import { RootState } from '../store';
import { createSelector } from 'reselect';
import { combineReducers } from '@reduxjs/toolkit';
import { menuReducer } from './menu.slice';
import { orgReducer } from './org.slice';
import { generalReducer } from './general.slice';
import { projectReducer } from './project.slice';
import { taxesReducer } from './taxes.slice';
import { paymodeReducer } from './paymode.slice';

export const settingReducer = combineReducers({
  menus: menuReducer,
  organization: orgReducer,
  general: generalReducer,
  project: projectReducer,
  taxes: taxesReducer,
  paymode: paymodeReducer,
});

export const selectSetting = (state: RootState) => state.setting;
export const selectMenus = createSelector([selectSetting], (state) => state.menus);
export const selectOrganization = createSelector([selectSetting], (state) => state.organization);
export const selectGeneral = createSelector([selectSetting], (state) => state.general);
export const selectProject = createSelector([selectSetting], (state) => state.project);
export const selectTaxes = createSelector([selectSetting], (state) => state.taxes);
export const selectPaymode = createSelector([selectSetting], (state) => state.paymode);
