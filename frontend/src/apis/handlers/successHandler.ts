import { notification } from 'antd';

import { codeMessage } from './codeMessage';
import { AxiosResponse } from 'axios';

const successHandler = (response: AxiosResponse, options = { notifyOnSuccess: false, notifyOnFailed: true }) => {
  const { data } = response;
  if (data && data.success === true) {
    const message = response.data && data.message;
    const dataStatus = response.status as keyof typeof codeMessage;
    const successText = message || codeMessage[dataStatus];
    if (options.notifyOnSuccess) {
      notification.open({
        type: 'success',
        message: `操作成功`,
        description: successText,
      });
    }
  } else {
    const message = response.data && data.message;
    const dataStatus = response.status as keyof typeof codeMessage;
    const errorText = message || codeMessage[dataStatus];
    const { status } = response;
    if (options.notifyOnFailed) {
      notification.open({
        type: 'error',
        message: `Request error ${status}`,
        description: errorText,
      });
    }
  }
};

export default successHandler;
