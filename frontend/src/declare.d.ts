import { HttpStatus } from '@nestjs/common';
import { Logger } from '@nestjs/common';

declare global {
  export interface ReactFCChildrenProps {
    children: React.ReactElement;
  }
  declare type ErrorResponseConvention<T = any> = {
    success: false;
    code: httpStatus;
    message: string;
    timestamp: number;
    path: string;
    cause?: string;
  };
  declare type ResponseConvention<T = any> = {
    code: HttpStatus;
    data?: T;
    message: 'success' | 'failed' | string;
    success: boolean;
  };
  declare type ApisResponseConvention<T = any> = ResponseConvention<T>;

  namespace PaginationConvention {
    export type PaginationParams = {
      pageNo: number;
      pageSize: number;
    };
    export type SearchParams<T = any> = T & PaginationParams;
    export interface DataTypeDef<T = any> {
      pageNo: number;
      pageSize: number;
      total: number;
      hasMore: boolean;
      rows: T;
    }
    export type PaginationResponseTypedef<T = any> = ApisResponseConvention<DataTypeDef<T>>;
  }

  namespace StoreCommonTypedef {
    export type DefaultTablePageData<T = any, S = any> = {
      tableData: T[];
      tableDataTotalSize: number;
      searchParams: S;
      loading: boolean;
      modifyLoading: boolean;
      success: boolean;
      fetchTime: number;
      pageNo: number;
      pageSize: number;
    };
  }
}
