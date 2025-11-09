import { HttpStatus } from '@nestjs/common';
import { CustomStatusCode as UtilsCustomStatusCode } from './_utils/custom.status.code';
import { Cache } from '@nestjs/cache-manager';
import { Default__v, Require_id, Types as MongooseTypes } from 'mongoose';

declare global {
  declare namespace NodeJS {
    export interface ProcessEnv {
      NODE_ENV: 'development' | 'production' | 'test';
      PORT: string;
      NEST_JWT_SECRET: string;
      NEST_MONGODB_URL: string;
      NEST_REDIS_HOST: string;
      NEST_REDIS_PORT: number;
      NEST_REDIS_PASSWORD: string;
      NEST_REDIS_DB: string;
    }
  }
  declare type CacheManager = Cache;
  declare type ErrorResponseConvention<T = any> = {
    code: UtilsCustomStatusCode | HttpStatus;
    message: string;
    timestamp: string;
    path: string;
    success: false;
    cause?: string;
  };
  declare type CustomErrorConvention<T = any> = {
    code: CustomErrorStatus;
    message: string;
  };
  declare type ResponseConvention<T = any> = {
    code: HttpStatus;
    data?: T;
    message: 'success' | 'failed' | string;
    success: boolean;
  };
  namespace Pagination {
    export type SearchParams<T = any> = T & {
      pageNo: number;
      pageSize: number;
    };

    export interface DataTypeDef<T = any> {
      pageNo: number;
      pageSize: number;
      total: number;
      hasMore: boolean;
      rows: T;
    }

    export type PaginationResponseTypedef<T = any> = ResponseConvention<DataTypeDef<T>>;
  }

  // mongodb schema
  declare type MongoDataObject<T = any> = Default__v<Require_id<T>>;
  declare namespace SchemaNamespace {
    export interface DefaultSchemaClass {
      enable: boolean; // 是否可用
      createtime: number; // 创建时间
      updatetime: number; // 更新时间
      deleteFlag: boolean; // 删除标记
      deletetime?: number; // 删除时间
    }
  }

  // 严格对比类型
  type IsExact<T, U> = (<G>() => G extends T ? 1 : 2) extends <G>() => G extends U ? 1 : 2 ? true : false;

  // 辅助类型：判断类型是否为 ObjectId
  type IsObjectId<T> = IsExact<T, MongooseTypes.ObjectId>;

  // 辅助类型：判断类型是否为 ObjectId | undefined
  type IsObjectIdOrUndefined<T> =
    IsExact<T, MongooseTypes.ObjectId | undefined> extends true
      ? true
      : IsExact<T, MongooseTypes.ObjectId | null> extends true
        ? true
        : false;

  // 主类型工具，从接口传输不了ObjectId类型的数据，所以要兼容一下
  declare type InterfaceSchemaFieldImplements<T> =
    IsObjectId<T> extends true
      ? string
      : {
          [K in keyof T]: T[K] extends (infer R)[] // 处理数组类型
            ? InterfaceSchemaFieldImplements<R>[] // 递归转换数组元素
            : T[K] extends (infer R)[] | undefined // 处理数组+undefined联合类型
              ? InterfaceSchemaFieldImplements<R>[] | undefined
              : IsObjectIdOrUndefined<T[K]> extends true
                ? string | undefined
                : IsObjectId<T[K]> extends true
                  ? string
                  : T[K] extends Record<string, any> // 处理对象类型
                    ? InterfaceSchemaFieldImplements<T[K]> // 递归转换对象属性
                    : T[K];
        };
}
