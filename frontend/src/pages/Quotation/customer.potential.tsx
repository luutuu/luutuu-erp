import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import {
  Button,
  Divider,
  Dropdown,
  Flex,
  MenuProps,
  Modal,
  Space,
  Table,
  TableColumnsType,
  Tag,
  Typography,
  notification,
} from 'antd';
import { Content } from 'antd/es/layout/layout';
import { useEffect, useRef } from 'react';
import {
  CheckCircleOutlined,
  DeleteOutlined,
  DisconnectOutlined,
  EditOutlined,
  EllipsisOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  FilePdfOutlined,
  PlusOutlined,
  SendOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import {
  OrderContentItemTypdef,
  OrderContractTypeEnum,
  OrderContractTypeObject,
  OrderListItemDataType,
  OrderStatusEnum,
  QuotationStatusEnumObject,
} from '@/apis/order';
import dayjs from 'dayjs';
import { selectCustomerPotentialQuotation } from '@/redux/order';
import { CustomerPotentialQuotationModify, ModifyProvideMembers } from './CustomerPotentialQutationModify';
import { orderDetailExport, OrderRead, OrderReadProvideMembers } from './QuotationRead';
import {
  readCustomerPotentialQuotationAction,
  addCustomerPotentialQuotationAction,
  updateCustomerPotentialQuotationAction,
  deleteCustomerPotentialQuotationAction,
  generateCustomerPotentialQuotationToOrderAction,
} from '@/redux/order/quotation/customer.potential.actions';
import './index.css';
import { Link } from 'react-router';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'customerName',
    label: '潜在客户名称',
    placeholder: '输入潜在客户名称查询',
  },
];

export type TableDataItemTypedef = OrderListItemDataType;

export const pageStoreOptions = {
  selector: selectCustomerPotentialQuotation,
  readAction: readCustomerPotentialQuotationAction,
  addAction: addCustomerPotentialQuotationAction,
  deleteAction: deleteCustomerPotentialQuotationAction,
  updateAction: updateCustomerPotentialQuotationAction,
  generateOrder: generateCustomerPotentialQuotationToOrderAction,
};

export const getStatusTag = (value: OrderStatusEnum) => {
  switch (value) {
    case OrderStatusEnum.QUOTATION_DRAFT:
      return <Tag color="cyan">{QuotationStatusEnumObject[OrderStatusEnum.QUOTATION_DRAFT]}</Tag>;
    case OrderStatusEnum.QUOTATION_PENDING:
      return <Tag color="blue">{QuotationStatusEnumObject[OrderStatusEnum.QUOTATION_PENDING]}</Tag>;
    case OrderStatusEnum.QUOTATION_ACCEPTED:
      return <Tag color="cyan">{QuotationStatusEnumObject[OrderStatusEnum.QUOTATION_ACCEPTED]}</Tag>;
    case OrderStatusEnum.QUOTATION_RESFUSED:
      return <Tag color="red">{QuotationStatusEnumObject[OrderStatusEnum.QUOTATION_RESFUSED]}</Tag>;
    case OrderStatusEnum.QUOTATION_CLOSED:
      return <Tag color="#f50">{QuotationStatusEnumObject[OrderStatusEnum.QUOTATION_CLOSED]}</Tag>;
    default:
      return <Tag color="cyan">{QuotationStatusEnumObject[OrderStatusEnum.QUOTATION_DRAFT]}</Tag>;
  }
};

const CustomerQutation: React.FC = () => {
  const dispatch = useAppDispatch();
  const modifyRef = useRef<ModifyProvideMembers>(null);
  const readRef = useRef<OrderReadProvideMembers>(null);
  const { loading, tableDataTotalSize, pageNo, pageSize, tableData } = useAppSelector(pageStoreOptions.selector);
  const [modal, contextHolder] = Modal.useModal();
  const [notificationRef, notificationContextHolder] = notification.useNotification();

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
    await dispatch(pageStoreOptions.updateAction({ _id: record._id, status: OrderStatusEnum.QUOTATION_PENDING })); // 开始处理订单
  };

  const onCancel = async (record: TableDataItemTypedef) => {
    modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleOutlined />,
      content: '请确认是否关闭该报价单？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        await dispatch(pageStoreOptions.updateAction({ _id: record._id, status: OrderStatusEnum.QUOTATION_CLOSED })); // 关闭报价单
      },
    });
  };

  const onRefuse = (record: TableDataItemTypedef) => {
    modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleOutlined />,
      content: '请确认潜在客户是否已拒绝该报价单？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        await dispatch(pageStoreOptions.updateAction({ _id: record._id, status: OrderStatusEnum.QUOTATION_RESFUSED })); // 报价单已被拒绝
      },
    });
  };

  const onAccept = async (record: TableDataItemTypedef) => {
    modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleOutlined />,
      content: '请确认潜在客户是否已接受该报价单？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        await dispatch(pageStoreOptions.updateAction({ _id: record._id, status: OrderStatusEnum.QUOTATION_ACCEPTED })); // 报价单已被接受
      },
    });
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
      content: '请确认是否删除该报价单？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        await dispatch(pageStoreOptions.deleteAction({ _id: record._id }));
      },
    });
  };

  const onGenerateOrder = async (record: TableDataItemTypedef) => {
    modal.confirm({
      title: '温馨提示',
      icon: <ExclamationCircleOutlined />,
      content: '是否根据报价单生成订单？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        const result = await dispatch(pageStoreOptions.generateOrder({ _id: record._id }));
        if (result?._id) {
          notificationRef.success({
            message: '成功',
            description: (
              <div>
                <Tag color="#108ee9">#{result.index}</Tag>订单已成功生成，请前往订单管理查看
              </div>
            ),
            actions: (
              <Space>
                <Link to={'/app/order'}>前往订单页面</Link>
              </Space>
            ),
          });
        }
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
      ...(record.status !== OrderStatusEnum.QUOTATION_ACCEPTED && record.status !== OrderStatusEnum.QUOTATION_PENDING
        ? [
            {
              key: '1',
              label: <a onClick={() => onUpdate(record)}>修改</a>,
              icon: <EditOutlined />,
            },
          ]
        : []),
      ...(record.status === OrderStatusEnum.QUOTATION_DRAFT
        ? [
            {
              key: '1-1',
              label: <span onClick={() => onStart(record)}>提交报价</span>,
              icon: <SendOutlined />,
            },
          ]
        : []),
      ...(record.status === OrderStatusEnum.QUOTATION_PENDING
        ? [
            {
              key: '1-2',
              label: <span onClick={() => onAccept(record)}>已接受</span>,
              icon: <CheckCircleOutlined />,
            },
          ]
        : []),
      ...(record.status === OrderStatusEnum.QUOTATION_ACCEPTED
        ? [
            {
              key: '1-5',
              label: <span onClick={() => onGenerateOrder(record)}>生成订单</span>,
              icon: <CheckCircleOutlined />,
            },
          ]
        : []),
      {
        key: '3',
        label: <a onClick={() => orderDetailExport(record)}>PDF下载</a>,
        icon: <FilePdfOutlined />,
      },
      {
        type: 'divider',
      },
      ...(record.status === OrderStatusEnum.QUOTATION_PENDING
        ? [
            {
              key: '1-3',
              label: <a onClick={() => onRefuse(record)}>已拒绝</a>,
              danger: true,
              icon: <StopOutlined />,
            },
          ]
        : []),
      ...(record.status === OrderStatusEnum.QUOTATION_DRAFT || record.status === OrderStatusEnum.QUOTATION_PENDING
        ? [
            {
              key: '1-4',
              label: <a onClick={() => onCancel(record)}>关闭</a>,
              danger: true,
              icon: <DisconnectOutlined />,
            },
          ]
        : []),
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
      title: '报价单编号',
      dataIndex: 'index',
      key: 'index',
      width: 100,
      render: (value: number) => {
        return <Tag color="#108ee9">#{value}</Tag>;
      },
    },
    {
      title: '报价单状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (value: OrderStatusEnum) => getStatusTag(value),
    },
    {
      title: '潜在客户',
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
          scroll={{ x: 1800 }}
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
      <CustomerPotentialQuotationModify ref={modifyRef} />
      <OrderRead ref={readRef} />
      {contextHolder}
      {notificationContextHolder}
    </Content>
  );
};
export default CustomerQutation;
