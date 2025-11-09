import client from '../app.client';

export interface ProductImageParamsTypedef {
  name: string;
  url: string;
}
export interface ProductItemDataTypedef {
  _id: string;
  name: string;
  category: {
    _id: string;
    name: string;
    color: string;
    desc: string;
  };
  categoryId: string; // 产品分类ID
  unit: string; // 单位
  desc: string; // 产品描述
  isPurchase: boolean; // 是否从供应商采购
  purchaseSupplier?: string; // 供应商
  supplier: {
    _id: string;
    name: string;
  };
  isSale: boolean; // 是否促销
  stock: number; // 库存数量
  stockWarning: number; // 库存预警数量
  price: number; // 产品价格
  cost: number; // 产品成本
  images: ProductImageParamsTypedef[]; // 产品图片
  projectId: string;
  tenantId: string;
  createUser: string;
  updateUser: string;
  enable: boolean; // 是否可用
  createtime: number; // 创建时间
  updatetime: number; // 更新时间
  deleteFlag: boolean; // 删除时间
  deletetime?: number; // 删除时间
}
export type ListProductParamsTypedef = {};
export const listProduct = async (
  params?: PaginationConvention.SearchParams<ListProductParamsTypedef>
): Promise<PaginationConvention.PaginationResponseTypedef<ProductItemDataTypedef[]>> => {
  return client.get('/business/product/list', { params: params }).then((response) => response.data);
};

export interface ProductImageParamsTypedef {
  name: string;
  url: string;
}
export interface AddProductParamsTypedef {
  code: string; // 产品编码
  name: string;
  categoryId: string; // 产品分类ID
  unit: string; // 单位
  desc: string; // 产品描述
  isPurchase: boolean; // 是否从供应商采购
  purchaseSupplier?: string; // 产品分类ID
  isSale: boolean; // 是否促销
  stock: number; // 库存数量
  stockWarning: number; // 库存预警数量
  price: number; // 产品价格
  cost: number; // 产品成本
  images: string[]; // 产品图片
}
export const addProduct = async (
  params?: AddProductParamsTypedef
): Promise<PaginationConvention.PaginationResponseTypedef<ProductItemDataTypedef[]>> => {
  return client
    .post('/business/product/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdateProductParamsTypedef extends Partial<AddProductParamsTypedef> {
  _id: string;
}
export const updateProduct = async (
  params?: UpdateProductParamsTypedef
): Promise<PaginationConvention.PaginationResponseTypedef<ProductItemDataTypedef[]>> => {
  return client.put('/business/product/update', params).then((response) => response.data);
};

export interface DeleteProductParamsTypedef {
  _id: string;
}
export const deleteProduct = async (
  params?: DeleteProductParamsTypedef
): Promise<PaginationConvention.PaginationResponseTypedef<ProductItemDataTypedef[]>> => {
  return client.delete('/business/product/delete', { params }).then((response) => response.data);
};
