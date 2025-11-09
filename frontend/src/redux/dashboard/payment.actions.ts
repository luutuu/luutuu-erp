import { AppDispatch, AppGetState } from '../store';
import { listPayment } from '@/apis/payment';
import { paymentActions } from './payment.slice';
import { selectDashboardPayment } from '.';

export const readPaymentTableCardDataAction = () => async (dispatch: AppDispatch, getState: AppGetState) => {
  const pageState = selectDashboardPayment(getState());
  dispatch(paymentActions.onChangeLoading(true));
  try {
    const response = await listPayment({
      pageNo: pageState.pageNo,
      pageSize: pageState.pageSize,
    });
    if (!response.data) throw response;
    dispatch(paymentActions.onChangeTableData(response.data.rows || []));
    dispatch(paymentActions.onChangeLoading(false));
    return response.data;
  } catch (e) {
    dispatch(paymentActions.onChangeLoading(false));
    throw e;
  }
};
