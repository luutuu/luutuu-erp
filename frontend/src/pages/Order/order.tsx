import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import {
  Button,
  Divider,
  Dropdown,
  Flex,
  MenuProps,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  TableColumnsType,
  Tag,
  Typography,
} from 'antd';
import { Content } from 'antd/es/layout/layout';
import { useEffect, useRef } from 'react';
import {
  DeleteOutlined,
  DisconnectOutlined,
  EditOutlined,
  EllipsisOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  FilePdfOutlined,
  PlusOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import {
  OrderContentItemTypdef,
  OrderContractTypeEnum,
  OrderContractTypeObject,
  OrderListItemDataType,
  OrderPayStatusEnum,
  OrderStatusEnum,
  OrderStatusEnumObject,
} from '@/apis/order';
import dayjs from 'dayjs';
import { addOrderAction, deleteOrderAction, readOrderAction, updateOrderAction } from '@/redux/order/order.actions';
import { selectOrder } from '@/redux/order';
import { ModifyOrder } from './OrderModify';
import './index.css';
import { orderDetailExport, OrderRead, OrderReadProvideMembers } from './OrderRead';
import Decimal from 'decimal.js';
import { Modify as ModifyPayment } from '../Payment/Modify';
import { ModifyProvideMembers as ModifyPaymentProvideMembers } from '../Payment';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'customerName',
    label: '客户名称',
    placeholder: '输入客户名称查询',
  },
];

export type TableDataItemTypedef = OrderListItemDataType;
export interface ModifyProps {}
export interface ModifyProvideMembers {
  open: (editForm?: OrderListItemDataType) => void;
  close: () => void;
}
export const pageStoreOptions = {
  selector: selectOrder,
  readAction: readOrderAction,
  addAction: addOrderAction,
  deleteAction: deleteOrderAction,
  updateAction: updateOrderAction,
};

export const getStatusTag = (value: OrderStatusEnum) => {
  switch (value) {
    case OrderStatusEnum.DRAFT:
      return <Tag color="cyan">{OrderStatusEnumObject[OrderStatusEnum.DRAFT]}</Tag>;
    case OrderStatusEnum.PENDING:
      return <Tag color="blue">{OrderStatusEnumObject[OrderStatusEnum.PENDING]}</Tag>;
    case OrderStatusEnum.COMPLETED:
      return <Tag color="cyan">{OrderStatusEnumObject[OrderStatusEnum.COMPLETED]}</Tag>;
    case OrderStatusEnum.CANCELED:
      return <Tag color="red">{OrderStatusEnumObject[OrderStatusEnum.CANCELED]}</Tag>;
    case OrderStatusEnum.FAILED:
      return <Tag color="#f50">{OrderStatusEnumObject[OrderStatusEnum.FAILED]}</Tag>;
    default:
      return <Tag color="cyan">{OrderStatusEnumObject[OrderStatusEnum.DRAFT]}</Tag>;
  }
};

export const getPayStatusTag = (value: OrderPayStatusEnum) => {
  switch (value) {
    case OrderPayStatusEnum.UNPAID:
      return <Tag color="red">未支付</Tag>;
    case OrderPayStatusEnum.PARTIAL_PAID:
      return <Tag color="orange">部分支付</Tag>;
    case OrderPayStatusEnum.PAID:
      return <Tag color="green">已支付</Tag>;
    default:
      return <Tag color="red">未支付</Tag>;
  }
};

const Order: React.FC = () => {
  const dispatch = useAppDispatch();
  const modifyRef = useRef<ModifyProvideMembers>(null);
  const modifyPaymentRef = useRef<ModifyPaymentProvideMembers>(null);
  const readRef = useRef<OrderReadProvideMembers>(null);
  const { loading, tableDataTotalSize, pageNo, pageSize, tableData } = useAppSelector(pageStoreOptions.selector);
  const [modal, contextHolder] = Modal.useModal();

  const onSearch = async (params: any) => {
    await dispatch(pageStoreOptions.readAction(undefined, params));
  };

  const refreshTable = async () => {
    await dispatch(pageStoreOptions.readAction());
  };

  const onPageChange = (pageNo: number, pageSize: number) => {
    dispatch(pageStoreOptions.readAction({ pageNo, pageSize }));
  };

  const onUpdate = (record: TableDataItemTypedef) => {
    modifyRef.current?.open(record);
  };

  const onStart = async (record: TableDataItemTypedef) => {
    await dispatch(pageStoreOptions.updateAction({ _id: record._id, status: OrderStatusEnum.PENDING })); // 开始处理订单
    await refreshTable();
  };

  const onCancel = async (record: TableDataItemTypedef) => {
    modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleOutlined />,
      content: '请确认是否取消该订单？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        await dispatch(pageStoreOptions.updateAction({ _id: record._id, status: OrderStatusEnum.CANCELED })); // 开始处理订单
        await refreshTable();
      },
    });
  };

  const onPayment = (record: TableDataItemTypedef) => {
    modifyPaymentRef.current?.openFormOrder(record);
  };

  useEffect(() => {
    refreshTable();
  }, []);

  const onCreate = () => {
    modifyRef.current?.open();
  };

  const onRemove = async (record: TableDataItemTypedef) => {
    modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleOutlined />,
      content: '请确认是否删除该订单？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        await dispatch(pageStoreOptions.deleteAction({ _id: record._id }));
        await refreshTable();
      },
    });
  };

  const dropdownMenu = (record: TableDataItemTypedef, index: number): MenuProps['items'] | undefined => {
    return [
      {
        key: '0',
        label: <a onClick={() => onRead(record)}>查看</a>,
        icon: <EyeOutlined />,
      },
      ...(record.status !== OrderStatusEnum.COMPLETED && record.status !== OrderStatusEnum.PENDING
        ? [
            {
              key: '1',
              label: <a onClick={() => onUpdate(record)}>修改</a>,
              icon: <EditOutlined />,
            },
          ]
        : []),
      ...(record.status === OrderStatusEnum.DRAFT
        ? [
            {
              key: '1-1',
              label: <a onClick={() => onStart(record)}>开始处理</a>,
              icon: <SendOutlined />,
            },
          ]
        : []),
      ...(record.status === OrderStatusEnum.DRAFT || record.status === OrderStatusEnum.PENDING
        ? [
            {
              key: '1-2',
              label: <a onClick={() => onCancel(record)}>取消</a>,
              danger: true,
              icon: <DisconnectOutlined />,
            },
          ]
        : []),
      {
        key: '2',
        label: <a onClick={() => onPayment(record)}>添加付款</a>,
        icon: <PlusOutlined />,
      },
      {
        type: 'divider',
      },
      {
        key: '3',
        label: <a onClick={() => orderDetailExport(record)}>PDF下载</a>,
        icon: <FilePdfOutlined />,
      },
      {
        key: '4',
        label: <a onClick={() => onRemove(record)}>删除</a>,
        icon: <DeleteOutlined />,
        danger: true,
      },
    ];
  };

  const onRead = (record: TableDataItemTypedef) => {
    readRef.current?.open(record);
  };

  const tableColumns: TableColumnsType<TableDataItemTypedef> = [
    {
      title: '订单编号',
      dataIndex: 'index',
      key: 'index',
      width: 100,
      render: (value: number) => {
        return <Tag color="#108ee9">#{value}</Tag>;
      },
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (value: OrderStatusEnum) => getStatusTag(value),
    },
    {
      title: '付款状态',
      dataIndex: 'payAmount',
      key: 'payAmount',
      width: 100,
      render: (value: number, record: OrderListItemDataType) => {
        const totalPrice = new Decimal(record.totalPrice || '0');
        const payAmount = new Decimal(value || '0');
        if (payAmount.gte(totalPrice)) {
          return getPayStatusTag(OrderPayStatusEnum.PAID);
        } else if (payAmount.gt(0)) {
          return getPayStatusTag(OrderPayStatusEnum.PARTIAL_PAID);
        } else {
          return getPayStatusTag(OrderPayStatusEnum.UNPAID);
        }
      },
    },
    {
      title: '客户',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (value: string) => {
        return value || '-';
      },
    },
    {
      title: '联系类型',
      dataIndex: 'contactType',
      key: 'contactType',
      width: 100,
      render: (value: OrderContractTypeEnum) => {
        return OrderContractTypeObject[+value as unknown as keyof typeof OrderContractTypeObject] || '-';
      },
    },
    {
      title: '联系方式',
      dataIndex: 'contact',
      key: 'contact',
    },
    {
      title: '品类数量',
      dataIndex: 'content',
      key: 'content',
      render: (value: OrderContentItemTypdef[]) => {
        return value.length;
      },
    },
    {
      title: '商品总数',
      dataIndex: 'content',
      key: 'content',
      render: (value: OrderContentItemTypdef[]) => {
        return value.reduce((acc, cur) => acc + cur.quantity, 0);
      },
    },
    {
      title: '税前总额',
      dataIndex: 'subTotalPrice',
      key: 'subTotalPrice',
      render: (value: string) => {
        return value;
      },
    },
    {
      title: '税率',
      dataIndex: 'taxes',
      key: 'taxes',
      render: (value: string) => {
        return value + '%';
      },
    },
    {
      title: '税后总额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (value: string) => {
        return value;
      },
    },
    {
      title: '已付款金额',
      dataIndex: 'payAmount',
      key: 'payAmount',
      render: (value: string) => {
        return value || '0';
      },
    },
    {
      title: '截止日期',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (value: number) => {
        return dayjs(value).format('YYYY-MM-DD');
      },
    },
    {
      title: '备注',
      dataIndex: 'desc',
      key: 'desc',
    },
    {
      title: '更新时间',
      dataIndex: 'updatetime',
      key: 'updatetime',
      width: 180,
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '创建时间',
      dataIndex: 'createtime',
      key: 'createtime',
      width: 180,
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: <Flex justify="center">操作</Flex>,
      dataIndex: '_id',
      key: '_id',
      fixed: 'right',
      width: 50,
      render: (_value, record, index) => {
        return (
          <Space split={<Divider type="vertical" />} style={{ padding: '0 12px' }} size={0}>
            <Dropdown menu={{ items: dropdownMenu(record, index) }} trigger={['click']}>
              <Typography.Link>
                <EllipsisOutlined style={{ color: 'black', fontSize: '18px' }} />
              </Typography.Link>
            </Dropdown>
          </Space>
        );
      },
    },
  ];

  return (
    <Content style={{ padding: '24px' }}>
      <TableSearch
        options={searchOptions}
        onFinish={onSearch}
        loading={loading}
        extraBtns={[
          <Button key={1} color="cyan" variant="solid" icon={<PlusOutlined />} loading={loading} onClick={onCreate}>
            添加
          </Button>,
        ]}
      />
      <Content className="table-content">
        <Table<TableDataItemTypedef>
          columns={tableColumns}
          dataSource={tableData}
          rowKey={'_id'}
          loading={loading}
          scroll={{ x: 2000 }}
          size="middle"
          pagination={{
            total: tableDataTotalSize,
            showSizeChanger: true,
            showQuickJumper: true,
            pageSize: pageSize,
            current: pageNo,
            onChange: onPageChange,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Content>
      <ModifyOrder ref={modifyRef} />
      <OrderRead ref={readRef} />
      <ModifyPayment ref={modifyPaymentRef} onFinish={refreshTable} />
      {contextHolder}
    </Content>
  );
};
export default Order;
