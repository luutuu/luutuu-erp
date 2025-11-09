import { customerCollect } from '@/apis/customer';
import { AppDispatch } from '../store';
import { customerActions } from './customer.slice';

export const readCustomerCollectAction = () => async (dispatch: AppDispatch) => {
  dispatch(customerActions.onChangeLoading(true));
  try {
    const response = await customerCollect();
    if (!response.data) throw response;
    dispatch(customerActions.onChangeData(response.data));
    dispatch(customerActions.onChangeLoading(false));
    return response.data;
  } catch (e) {
    dispatch(customerActions.onChangeLoading(false));
    throw e;
  }
};
