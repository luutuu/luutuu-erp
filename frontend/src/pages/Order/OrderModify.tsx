import React, { useCallback, useRef } from 'react';
import Decimal from 'decimal.js';
import dayjs from 'dayjs';
import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Button, Col, DatePicker, Descriptions, Form, Input, InputNumber, Row, Select, Space, Switch, Tag } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { ModifyProps, ModifyProvideMembers, pageStoreOptions, TableDataItemTypedef } from './order';
import {
  DraftOrderStatusEnumObject,
  OrderContractTypeObject,
  OrderStatusEnum,
  OrderStatusEnumObject,
} from '@/apis/order';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { listProduct, ListProductParamsTypedef, ProductItemDataTypedef } from '@/apis/product/product';
import { SelectTable } from '@/components/GenerateSelect/table.select';
import { listTaxes, ListTaxesParamsTypedef, TaxesListItemDataType } from '@/apis/setting/taxes';
import { CustomerListItemDataType, CustomerStatusEnum, listCustomer, ListCustomerParamsTypedef } from '@/apis/customer';
import { readUserListByOrgId, ReadUserListByOrgIdParams, UserItemTypedef } from '@/apis/setting/user';
import {
  customerTableSelectColumns,
  managerTableSelectColumns,
  productTableSelectColumns,
  taxesTableSelectColumns,
} from '@/components/GenerateSelect/tableColumns';
import { readDefaultTaxesAction } from '@/redux/setting/taxes.actions';
import { OrderForm, OrderFormProvideMembers } from './OrderForm';

export const ModifyOrder = forwardRef<ModifyProvideMembers, ModifyProps>(({}: ModifyProps, ref) => {
  const [visible, setVisible] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [updateItem, setUpdateItem] = useState<TableDataItemTypedef>();
  const [taxesDefaultRow, setTaxesDefaultRow] = useState<TaxesListItemDataType | null>();
  const dispatch = useAppDispatch();
  const { modifyLoading: loading } = useAppSelector(pageStoreOptions.selector);
  const orderFormRef = useRef<OrderFormProvideMembers>(null);

  const onCancel = () => {
    setVisible(false);
  };

  const afterOpenChange = (open?: boolean) => {
    if (!open) {
      setUpdateItem(undefined);
      orderFormRef.current?.getFormInstance().resetFields();
    }
  };

  const open = (target?: TableDataItemTypedef) => {
    setIsUpdate(!!target);
    setUpdateItem(target || undefined);
    setVisible(true);
  };

  const onSubmit = async () => {
    const formValues = await orderFormRef.current?.getFormInstance().validateFields();
    const params = {
      ...formValues,
      color: typeof formValues.color === 'object' ? formValues.color.toHexString() : formValues.color,
      manager: typeof formValues.manager === 'object' ? formValues.manager?.[0] : formValues.manager,
      customer: typeof formValues.customer === 'object' ? formValues.customer?.[0] : formValues.customer,
      taxesId: typeof formValues.taxesId === 'object' ? formValues.taxesId?.[0] : formValues.taxesId,
      content: formValues.content.map((item: any) => ({
        ...item,
        productId: typeof item.productId === 'object' ? item.productId?.[0] : item.productId,
      })),
      endDate: dayjs(formValues.endDate).valueOf(),
    };
    if (isUpdate && updateItem?._id) {
      await dispatch(
        pageStoreOptions.updateAction({
          ...params,
          _id: updateItem?._id,
        })
      );
    } else {
      await dispatch(pageStoreOptions.addAction(params));
    }
    onCancel();
  };

  useImperativeHandle(ref, () => ({
    open,
    close: onCancel,
  }));

  return (
    <Drawer
      title={isUpdate ? '修改订单' : '新增订单'}
      placement="right"
      onCancel={onCancel}
      width={1000}
      onOk={onSubmit}
      open={visible}
      loading={loading}
      afterOpenChange={afterOpenChange}
    >
      <OrderForm updateItem={updateItem} ref={orderFormRef} />
    </Drawer>
  );
});
