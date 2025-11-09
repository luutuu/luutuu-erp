import { AxiosRequestConfig as _AxiosRequestConfig } from "axios";

declare module "axios" {
  export interface AxiosRequestConfig extends _AxiosRequestConfig {
    customConfig?: {
      notifyOnSuccess?: boolean;
      notifyOnFailed?: boolean; // default: true
      failRejected?: boolean; // default: true
    };
  }
}
