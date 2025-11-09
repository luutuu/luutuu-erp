import { UpdateQuery } from 'mongoose';

// 工厂函数，插值调用
export const DBFactoryAdd = <T extends SchemaNamespace.DefaultSchemaClass>(
  params: Omit<T, keyof SchemaNamespace.DefaultSchemaClass> & Partial<SchemaNamespace.DefaultSchemaClass>
): T => {
  return Object.assign(
    {
      enable: true, // 是否可用
      createtime: Date.now(), // 创建时间
      updatetime: Date.now(), // 更新时间
      deleteFlag: false, // 删除标记
    },
    params
  ) as T;
};

// 工厂函数，更新值调用
export const DBFactoryUpdate = <T extends SchemaNamespace.DefaultSchemaClass>(
  params: UpdateQuery<T>
): Partial<T> & { updatetime: number } => {
  delete params['_id'];
  delete params['__v'];
  return Object.assign(
    {
      updatetime: Date.now(),
    },
    params
  );
};

// 工厂函数，删除值调用
export const DBFactoryRemove = <T extends SchemaNamespace.DefaultSchemaClass>(
  params: Partial<T>
): Partial<T> & {
  updatetime: number;
  deleteFlag: boolean;
  deletetime: number;
  enable: boolean;
} => {
  delete params['_id'];
  delete params['__v'];
  return Object.assign(
    {
      updatetime: Date.now(),
      deleteFlag: true,
      deletetime: Date.now(),
      enable: false,
    },
    params
  );
};

// 工厂函数，删除值调用
export const DBFactoryToggleAble = <T extends SchemaNamespace.DefaultSchemaClass>(
  params: Partial<T> & { enable: boolean }
): Partial<T> & {
  updatetime: number;
} => {
  return Object.assign(
    {
      updatetime: Date.now(),
    },
    params
  );
};

export const excludeEmptyValue = (params: Record<string, any>): Record<string, any> => {
  for (const key in params) {
    if (params[key] === undefined) {
      delete params[key];
    }
  }
  return params;
};
