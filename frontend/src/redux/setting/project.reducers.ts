import { PayloadAction } from '@reduxjs/toolkit';
import { defaultProjectName, ProjectStateTypedef } from './project.slice';
import { ProjectListItemDataType } from '@/apis/setting/project';
import { storePersist } from '@/utils/storePersist';

export interface ProjectActionPayload {
  value: ProjectListItemDataType[];
}

export interface ProjectChangeActionPayload {
  value: string;
}

export const onReadProjectyStart = (state: ProjectStateTypedef) => {
  state.loading = true;
};

export const onReadProjectySuccess = (state: ProjectStateTypedef, action: PayloadAction<ProjectActionPayload>) => {
  state.loading = false;
  state.data = action.payload.value;
  storePersist.set('userProject', action.payload.value);
  const mainSelect = action.payload.value.find((item) => item.name === defaultProjectName);
  if (mainSelect && !state.selected) {
    state.selected = mainSelect._id;
    localStorage.setItem('currentProject', state.selected);
  }
};

export const onReadProjectyError = (state: ProjectStateTypedef) => {
  state.loading = false;
};

export const onCurrentProjectChange = (
  state: ProjectStateTypedef,
  action: PayloadAction<ProjectChangeActionPayload>
) => {
  localStorage.setItem('currentProject', action.payload.value);
  state.selected = action.payload.value;
};
