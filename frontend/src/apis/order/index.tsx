import client from '../app.client';
import { CustomerListItemDataType } from '../customer';

export interface OrderContentItemTypdef {
  productId: string;
  productName: string;
  quantity: number;
  price: string;
  unit: string;
  totalPrice: string;
}
export enum OrderStatusEnum {
  DRAFT,
  PENDING,
  CANCELED,
  COMPLETED,
  FAILED,
  QUOTATION_DRAFT = 100,
  QUOTATION_PENDING,
  QUOTATION_ACCEPTED,
  QUOTATION_RESFUSED,
  QUOTATION_CLOSED,
}
export enum OrderTypeEnum {
  FORMAL, // 正式订单
  CUSTOMER_QUOTATION, // 客户报价
  CUSTOMER_POTENTIAL_QUTATION, // 潜在客户报价
}
export enum OrderPayStatusEnum {
  UNPAID, // 未支付
  PARTIAL_PAID, // 部分支付
  PAID, // 已支付
  REFUNDED, // 已退款
  PARTIAL_REFUNDED, // 部分退款
}
export const OrderStatusEnumObject = {
  [OrderStatusEnum.DRAFT]: '草稿',
  [OrderStatusEnum.PENDING]: '处理中',
  [OrderStatusEnum.CANCELED]: '取消',
  [OrderStatusEnum.COMPLETED]: '完成',
  [OrderStatusEnum.FAILED]: '失败',
};
export const DraftOrderStatusEnumObject = {
  [OrderStatusEnum.DRAFT]: '草稿',
  [OrderStatusEnum.PENDING]: '处理中',
  [OrderStatusEnum.COMPLETED]: '完成',
};
// 报价单状态
export const QuotationStatusEnumObject = {
  [OrderStatusEnum.QUOTATION_DRAFT]: '草稿',
  [OrderStatusEnum.QUOTATION_PENDING]: '待接受',
  [OrderStatusEnum.QUOTATION_ACCEPTED]: '已接受',
  [OrderStatusEnum.QUOTATION_RESFUSED]: '已拒绝',
  [OrderStatusEnum.QUOTATION_CLOSED]: '已关闭',
};
export enum OrderContractTypeEnum {
  PHONE,
  WECHAT,
  QQ,
  EMAIL,
  OTHER,
}
export const OrderContractTypeObject = {
  [OrderContractTypeEnum.PHONE]: '手机',
  [OrderContractTypeEnum.WECHAT]: '微信',
  [OrderContractTypeEnum.QQ]: 'QQ',
  [OrderContractTypeEnum.EMAIL]: '邮箱',
  [OrderContractTypeEnum.OTHER]: '其他',
};

export interface OrderListItemDataType {
  _id: string;

  status: OrderStatusEnum;
  type: OrderTypeEnum;
  customer: string; // 客户
  customerName: string;
  manager: string; // 负责人
  managerName: string;
  endDate: number; // 结束时间
  content: OrderContentItemTypdef[]; // 订单内容
  desc: string; // 描述
  index: number; // 订单编号
  contact: string;
  contactType: OrderContractTypeEnum;

  taxes: string;
  taxesId: string;
  taxesName: string;

  subTotalPrice: string;
  totalPrice: string;

  payAmount: number; // 付款金额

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

export type ListOrderParamsTypedef = {
  name?: string;
  enable?: boolean;
  type: OrderTypeEnum;
};
export const listOrder = async (
  params?: Partial<PaginationConvention.SearchParams<ListOrderParamsTypedef>>
): Promise<PaginationConvention.PaginationResponseTypedef<OrderListItemDataType[]>> => {
  return client.get('/business/order/list', { params: params }).then((response) => response.data);
};

export type OrderCollectResponseTypedef = Record<string, { order: number; total: number }>;
export const orderCollect = async (): Promise<ResponseConvention<OrderCollectResponseTypedef>> => {
  return client.get('/business/order/dashboard/collect').then((response) => response.data);
};

export interface DashboardTenderRangeResponseTypedef {
  last: Record<string, { order: number; total: number }>;
  this: Record<string, { order: number; total: number }>;
}
export const orderTrend = async (
  range?: 'week' | 'month' | 'year'
): Promise<ResponseConvention<DashboardTenderRangeResponseTypedef>> => {
  return client.get('/business/order/dashboard/trend', { params: { range } }).then((response) => response.data);
};

export const orderUnpaid = async (): Promise<
  ResponseConvention<{
    unpaidCount: 0;
    unpaidTotal: 0;
  }>
> => {
  return client.get('/business/order/dashboard/unpaid').then((response) => response.data);
};

export const findOrderById = async (id: string): Promise<ApisResponseConvention<OrderListItemDataType>> => {
  return client.get('/business/order/findById', { params: { _id: id } }).then((response) => response.data);
};

export interface AddOrderParamsTypedef {
  name: string;
  manager: string; // 负责人
  contact: string; // 联系方式
  desc: string; // 产品描述
  tags: string[];
  type: OrderTypeEnum;
  status: OrderStatusEnum; // 订单状态
}
export const addOrder = async (
  params: AddOrderParamsTypedef
): Promise<ApisResponseConvention<OrderListItemDataType>> => {
  return client
    .post('/business/order/add', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface UpdateOrderParamsTypedef extends Partial<AddOrderParamsTypedef> {
  _id: string;
}
export const updateOrder = async (
  params: UpdateOrderParamsTypedef
): Promise<ApisResponseConvention<OrderListItemDataType>> => {
  return client
    .put('/business/order/update', params, { customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface DeleteOrderParamsTypedef {
  _id: string;
}
export const deleteOrder = async (
  params: DeleteOrderParamsTypedef
): Promise<ApisResponseConvention<OrderListItemDataType>> => {
  return client
    .delete('/business/order/delete', { params, customConfig: { notifyOnSuccess: true } })
    .then((response) => response.data);
};

export interface QuotationGenerateOrderParamsDto {
  _id: string; // 报价单ID
}
export const quotationGenerateOrder = async (
  params: QuotationGenerateOrderParamsDto
): Promise<ApisResponseConvention<OrderListItemDataType>> => {
  return client.post('/business/order/quotation/generateOrder', params).then((response) => response.data);
};
