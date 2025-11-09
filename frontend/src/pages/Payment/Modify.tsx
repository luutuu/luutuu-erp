import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Col, DatePicker, Form, Row, Statistic } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
import { ModifyProps, ModifyProvideMembers, pageStoreOptions, TableDataItemTypedef } from '.';
import { CustomerListItemDataType, ListCustomerParamsTypedef, listCustomer } from '@/apis/customer';
import { SelectTable } from '@/components/GenerateSelect/table.select';
import {
  customerTableSelectColumns,
  managerTableSelectColumns,
  orderTableSelectColumns,
  paymodeTableSelectColumns,
} from '@/components/GenerateSelect/tableColumns';
import { findOrderById, listOrder, ListOrderParamsTypedef, OrderListItemDataType } from '@/apis/order';
import { UserItemTypedef, ReadUserListByOrgIdParams, readUserListByOrgId } from '@/apis/setting/user';
import { listPaymode, ListPaymodeParamsTypedef, PaymodeListItemDataType } from '@/apis/setting/paymode';
import dayjs from 'dayjs';
import Decimal from 'decimal.js';

export const Modify = forwardRef<ModifyProvideMembers, ModifyProps>(({ onFinish }: ModifyProps, ref) => {
  const [visible, setVisible] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [updateItem, setUpdateItem] = useState<TableDataItemTypedef | null>();
  const [paymentOrder, setPaymentOrder] = useState<OrderListItemDataType | null>(null);
  const dispatch = useAppDispatch();
  const { modifyLoading: loading } = useAppSelector(pageStoreOptions.selector);
  const [form] = useForm();

  const onCancel = () => {
    setVisible(false);
  };

  const afterOpenChange = (open?: boolean) => {
    if (!open) {
      setUpdateItem(null);
      form.resetFields();
    }
  };

  const open = (target?: TableDataItemTypedef) => {
    setPaymentOrder(null);
    setIsUpdate(!!target);
    setUpdateItem(target || null);
    setVisible(true);
  };

  const openFormOrder = (order: OrderListItemDataType) => {
    setIsUpdate(false);
    setUpdateItem(null);
    setVisible(true);
    setPaymentOrder(order);
    form.setFieldsValue({
      order: [order._id],
      orderIndex: order.index,
      customer: order.customer,
      customerName: order.customerName,
    });
  };

  useImperativeHandle(ref, () => ({
    open,
    close: onCancel,
    openFormOrder: openFormOrder,
  }));

  const onSubmit = async () => {
    const formValues = await form.validateFields();
    const params = {
      ...formValues,
      manager: typeof formValues.manager === 'object' ? formValues.manager?.[0] : formValues.manager,
      order: typeof formValues.order === 'object' ? formValues.order?.[0] : formValues.order,
      paymode: typeof formValues.paymode === 'object' ? formValues.paymode?.[0] : formValues.paymode,
      payDate: dayjs(formValues.payDate).valueOf(),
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
    if (onFinish) {
      onFinish();
    }
  };

  const fetchOrderInfo = useCallback(() => {
    if (updateItem && updateItem.order) {
      findOrderById(updateItem.order).then((res) => {
        if (res.data) {
          setPaymentOrder(res.data);
        } else {
          setPaymentOrder(null);
        }
      });
    }
  }, [updateItem]);

  useEffect(() => {
    if (updateItem) {
      form.setFieldsValue({
        desc: updateItem.desc,
        value: updateItem.value,
        paymode: [updateItem.paymode],
        paymodeName: updateItem.paymodeName,
        customer: updateItem.customer,
        customerName: updateItem.customerName,
        manager: [updateItem.manager],
        payDate: dayjs(updateItem.payDate),
        orderIndex: updateItem.orderIndex,
        order: [updateItem.order],
      });
      fetchOrderInfo();
    } else {
      form.setFieldsValue({
        payDate: dayjs(),
      });
    }
  }, [updateItem]);
  const onPreOrderEcho = useCallback((): OrderListItemDataType[] => {
    return updateItem
      ? ([
          {
            _id: updateItem.order,
            index: updateItem.orderIndex,
          },
        ] as OrderListItemDataType[])
      : paymentOrder
        ? ([
            {
              _id: paymentOrder._id,
              index: paymentOrder.index,
            },
          ] as OrderListItemDataType[])
        : [];
  }, [updateItem]);

  const onPreManagerEcho = useCallback((): UserItemTypedef[] => {
    return updateItem
      ? ([
          {
            _id: updateItem.manager,
            name: updateItem.managerName,
          },
        ] as UserItemTypedef[])
      : [];
  }, [updateItem]);

  const onPrePaymodeEcho = useCallback((): PaymodeListItemDataType[] => {
    return updateItem
      ? ([
          {
            _id: updateItem.paymode,
            name: updateItem.paymodeName,
          },
        ] as PaymodeListItemDataType[])
      : [];
  }, [updateItem]);

  const onSelectOrder = (values: string[], orders: OrderListItemDataType[]) => {
    setPaymentOrder(orders[0]);
    form.setFieldsValue({
      orderIndex: orders[0].index,
      customer: orders[0].customer,
      customerName: orders[0].customerName,
    });
  };

  const onSelectManager = (values: string[], users: UserItemTypedef[]) => {
    form.setFieldsValue({
      managerName: users[0].name,
    });
  };
  const onSelectPaymode = (values: string[], paymode: PaymodeListItemDataType[]) => {
    form.setFieldsValue({
      paymodeName: paymode[0].name,
    });
  };
  const formItems: FormItemTypedef[] = [
    {
      name: 'order',
      label: '订单',
      type: 'custom',
      placeholder: '请选择订单',
      colspan: 24,
      rules: [{ required: true, message: '请选择订单' }],
      customRender() {
        return (
          <SelectTable<OrderListItemDataType, ListOrderParamsTypedef>
            load={listOrder}
            placeholder="请选择订单"
            selectExtraProps={{ prefix: '#', popupMatchSelectWidth: 400 }}
            labelField="index"
            onPreEcho={onPreOrderEcho}
            onChange={onSelectOrder}
            columns={orderTableSelectColumns}
          />
        );
      },
    },
    {
      name: 'customer',
      label: '客户',
      type: 'text',
      colspan: 0,
      formItemProps: {
        hidden: true,
      },
    },
    {
      name: 'customerName',
      label: '客户名称',
      type: 'text',
      placeholder: '客户名称',
      colspan: 24,
      fieldProps: {
        readOnly: true,
      },
    },
    {
      name: 'orderIndex',
      label: '订单编号',
      type: 'text',
      colspan: 0,
      formItemProps: {
        hidden: true,
      },
    },
    {
      name: 'manager',
      label: '负责人',
      type: 'custom',
      colspan: 24,
      placeholder: '请选择负责人',
      rules: [{ required: true, message: '请选择负责人' }],
      customRender() {
        return (
          <SelectTable<UserItemTypedef, ReadUserListByOrgIdParams>
            load={readUserListByOrgId}
            onChange={onSelectManager}
            onPreEcho={onPreManagerEcho}
            placeholder="请选择负责人"
            columns={managerTableSelectColumns}
            selectExtraProps={{
              popupMatchSelectWidth: 380,
            }}
          />
        );
      },
    },
    {
      name: 'managerName',
      label: '负责人名称',
      type: 'text',
      colspan: 0,
      formItemProps: {
        hidden: true,
      },
    },
    {
      name: 'payDate',
      label: '付款时间',
      type: 'custom',
      colspan: 24,
      placeholder: '请输入付款日期',
      rules: [{ required: true, message: '请输入付款日期' }],
      customRender() {
        return (
          <DatePicker showTime style={{ width: '100%' }} placeholder="请输入付款日期" format={'YYYY-MM-DD HH:mm:ss'} />
        );
      },
    },
    {
      name: 'paymode',
      label: '付款方式',
      type: 'custom',
      colspan: 24,
      placeholder: '请选择付款方式',
      rules: [{ required: true, message: '请选择付款方式' }],
      customRender() {
        return (
          <SelectTable<PaymodeListItemDataType, ListPaymodeParamsTypedef>
            load={listPaymode}
            onChange={onSelectPaymode}
            onPreEcho={onPrePaymodeEcho}
            placeholder="请选择客户"
            columns={paymodeTableSelectColumns}
            selectExtraProps={{
              popupMatchSelectWidth: 300,
            }}
          />
        );
      },
    },
    {
      name: 'paymodeName',
      label: '付款类型名称',
      type: 'text',
      colspan: 0,
      formItemProps: {
        hidden: true,
      },
    },
    {
      name: 'value',
      label: '付款金额',
      type: 'number',
      placeholder: '请输入付款金额',
      colspan: 24,
      rules: [{ required: true, message: '请输入付款金额' }],
      fieldProps: {
        style: {
          width: '100%',
        },
        prefix: '￥',
      },
    },
    {
      name: 'desc',
      label: '备注',
      type: 'textarea',
      placeholder: '请输入备注',
      fieldProps: {
        style: { height: 100 },
      },
      rules: [{ required: true, message: '请输入备注' }],
    },
    // {
    //   name: 'isDefault',
    //   label: '是否默认',
    //   type: 'switch',
    // },
    // {
    //   name: 'enable',
    //   label: '是否启用',
    //   type: 'switch',
    //   initialValue: true,
    // },
  ];
  return (
    <Drawer
      title={isUpdate ? '编辑付款' : '添加付款'}
      placement="right"
      onCancel={onCancel}
      width={800}
      onOk={onSubmit}
      loading={loading}
      open={visible}
      afterOpenChange={afterOpenChange}
    >
      <Row>
        <Col span={12}>
          <Form form={form} layout="vertical">
            <FormItems gutter={12} items={formItems} />
          </Form>
        </Col>
        <Col span={10} offset={2}>
          <Row gutter={[0, 24]}>
            <Col span={24}>
              <Statistic title="订单编号" value={paymentOrder?.index ? `#${paymentOrder?.index}` : '-'} />
            </Col>
            <Col span={24}>
              <Statistic title="订单负责人" value={paymentOrder?.managerName || '-'} />
            </Col>
            <Col span={24}>
              <Statistic title="订单总金额" value={paymentOrder?.totalPrice ? `￥${paymentOrder?.totalPrice}` : '-'} />
            </Col>
            <Col span={24}>
              <Statistic title="已支付金额" value={paymentOrder?.payAmount ? `￥${paymentOrder?.payAmount}` : '-'} />
            </Col>
            <Col span={24}>
              <Statistic
                title="待支付金额"
                value={
                  paymentOrder?.payAmount && paymentOrder?.totalPrice
                    ? `￥${new Decimal(paymentOrder?.totalPrice).minus(paymentOrder?.payAmount).toFixed(2, Decimal.ROUND_DOWN)}`
                    : '-'
                }
              />
            </Col>
          </Row>
        </Col>
      </Row>
    </Drawer>
  );
});
