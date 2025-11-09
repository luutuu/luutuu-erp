import { notification } from "antd";
import { codeMessage, customCode } from "./codeMessage";
import { AxiosError } from "axios";
import store from "@/redux/store";
import { onLogoutAction } from "@/redux/auth/login.actions";

const errorHandler = (error: AxiosError<ErrorResponseConvention>): ErrorResponseConvention => {
  const defaultResponse: Readonly<Omit<ErrorResponseConvention, 'message'>> & { message: string } = {
    success: false,
    code: error.code,
    timestamp: Date.now(),
    path: error.config?.url || '',
    message: "无法连接到互联网，检查您的互联网网络。",
  }
  if (!navigator.onLine) {
    notification.open({
      type: "error",
      message: "没有互联网连接",
      description:
        "无法连接到互联网，检查您的互联网网络。",
    });
    defaultResponse.message = "无法连接到互联网，检查您的互联网网络。"
    return defaultResponse;
  }

  const { response } = error;

  if (!response) {
    defaultResponse.message = "无法连接到服务器，请联系您的帐户管理员。"
    return defaultResponse;
  }
  if (response && response.status === 401) {
    store.dispatch(onLogoutAction());
  }

  if (response && response.status) {
    const message = response.data && response.data.message;

    const dataStatus = response.status as (keyof typeof codeMessage & string);
    let errorText = message || codeMessage[dataStatus] || "Unknown error";
    if (!message) {
      const tempText = customCode[response.data.code as keyof typeof customCode];
      if (response.data && response.data.code && tempText) {
        errorText = tempText;
      }
    }
    notification.open({
      type: 'error',
      message: `Request error ${dataStatus}`,
      description: errorText,
    });

    return response.data;
  } else {
    notification.open({
      type: 'error',
      message: "连接到服务器时出现问题。",
      description: "无法连接到服务器，请稍后重试。",
    });
    defaultResponse.message = "无法连接到服务器，请联系您的帐户管理员。"
    return defaultResponse;
  }
};

export default errorHandler;
