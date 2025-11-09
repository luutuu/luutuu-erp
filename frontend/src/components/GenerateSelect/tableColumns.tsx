import { CustomerListItemDataType } from '@/apis/customer';
import { ProductItemDataTypedef } from '@/apis/product/product';
import { UserItemTypedef } from '@/apis/setting/user';
import { TaxesListItemDataType } from '@/apis/setting/taxes';
import { TableColumnsType, Tag } from 'antd';
import { OrderListItemDataType } from '@/apis/order';
import { PaymodeListItemDataType } from '@/apis/setting/paymode';
import { SupplierListItemDataType } from '@/apis/supplier';
import { CategoryListItemDataType } from '@/apis/category';

export const managerTableSelectColumns: TableColumnsType<UserItemTypedef> = [
  {
    title: '用户名',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '手机号',
    dataIndex: 'phone',
    key: 'phone',
  },
];

export const customerTableSelectColumns: TableColumnsType<CustomerListItemDataType> = [
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '描述',
    dataIndex: 'desc',
    key: 'desc',
  },
];

export const productTableSelectColumns: TableColumnsType<ProductItemDataTypedef> = [
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '产品分类',
    dataIndex: 'category',
    key: 'category',
    render(value: ProductItemDataTypedef['category'], record, index) {
      return value ? <Tag color={value.color}>{value.name}</Tag> : '-';
    },
  },
  {
    title: '单位',
    dataIndex: 'unit',
    key: 'unit',
  },
  {
    title: '库存',
    dataIndex: 'stock',
    key: 'stock',
  },
  {
    title: '价格',
    dataIndex: 'price',
    key: 'price',
  },
];

export const taxesTableSelectColumns: TableColumnsType<TaxesListItemDataType> = [
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '税率',
    dataIndex: 'value',
    key: 'value',
  },
];

export const orderTableSelectColumns: TableColumnsType<OrderListItemDataType> = [
  {
    title: '编号',
    dataIndex: 'index',
    key: 'index',
    render(value: string, record, index) {
      return <Tag color="#108ee9">#{value}</Tag>;
    },
  },
  {
    title: '客户名称',
    dataIndex: 'customerName',
    key: 'customerName',
  },
];

export const paymodeTableSelectColumns: TableColumnsType<PaymodeListItemDataType> = [
  {
    title: '支付类型',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '备注',
    dataIndex: 'desc',
    key: 'desc',
  },
];

export const supplierTableSelectColumns: TableColumnsType<SupplierListItemDataType> = [
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '备注',
    dataIndex: 'desc',
    key: 'desc',
  },
];

export const categoryTableSelectColumns: TableColumnsType<CategoryListItemDataType> = [
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name',
    render(value, record, index) {
      return <Tag color={record.color}>{value}</Tag>;
    },
  },
  {
    title: '备注',
    dataIndex: 'desc',
    key: 'desc',
  },
];
