import { listUserProject } from '@/apis/setting/project';
import { AppDispatch } from '../store';
import { generalActions } from './general.slice';
import { projectActions } from './project.slice';

export const readUserProjectAction = () => async (dispatch: AppDispatch) => {
  dispatch(projectActions.onReadProjectyStart());
  const response = await listUserProject();
  if (response.success && response.data) {
    dispatch(projectActions.onReadProjectySuccess({ value: response.data }));
    return response.data;
  } else {
    dispatch(generalActions.onReadCategoryError());
    throw response;
  }
};
