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
  EditOutlined,
  EllipsisOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  FilePdfOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Modify } from './Modify';
import dayjs from 'dayjs';
import { selectPayment } from '@/redux/payment';
import {
  addPaymentAction,
  deletePaymentAction,
  readPaymentAction,
  updatePaymentAction,
} from '@/redux/payment/payment.actions';
import { PaymentListItemDataType } from '@/apis/payment';
import { OrderListItemDataType } from '@/apis/order';
import { paymentDetailExport, PaymentRead, PaymentReadProvideMembers } from './Read';
import './index.css';
import { orderDetailExport } from '../Order/OrderRead';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '名称',
    placeholder: '输入名称查询',
  },
];

export type TableDataItemTypedef = PaymentListItemDataType;
export interface ModifyProps {
  onFinish?: () => void;
}
export interface ModifyProvideMembers {
  open: (editForm?: PaymentListItemDataType) => void;
  close: () => void;
  openFormOrder: (order: OrderListItemDataType) => void;
}
export const pageStoreOptions = {
  selector: selectPayment,
  readAction: readPaymentAction,
  addAction: addPaymentAction,
  deleteAction: deletePaymentAction,
  updateAction: updatePaymentAction,
};

const Customer: React.FC = () => {
  const dispatch = useAppDispatch();
  const modifyRef = useRef<ModifyProvideMembers>(null);
  const readRef = useRef<PaymentReadProvideMembers>(null);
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

  const onRead = (record: TableDataItemTypedef) => {
    readRef.current?.open(record);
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
      content: '请确认是否删除该付款记录？',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        dispatch(pageStoreOptions.deleteAction({ _id: record._id }));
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
      {
        key: '1',
        label: <a onClick={() => onUpdate(record)}>修改</a>,
        icon: <EditOutlined />,
      },
      {
        type: 'divider',
      },
      {
        key: '3',
        label: <a onClick={() => paymentDetailExport(record)}>PDF下载</a>,
        icon: <FilePdfOutlined />,
      },
      {
        key: '4',
        label: <a onClick={() => onRemove(record)}>删除</a>,
        icon: <DeleteOutlined />,
      },
    ];
  };

  const tableColumns: TableColumnsType<TableDataItemTypedef> = [
    {
      title: '订单编号',
      dataIndex: 'orderIndex',
      key: 'orderIndex',
      width: 100,
      render: (value: number) => {
        return <Tag color="#108ee9">#{value}</Tag>;
      },
    },
    {
      title: '客户名称',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: '负责人',
      dataIndex: 'managerName',
      key: 'managerName',
    },
    {
      title: '付款方式',
      dataIndex: 'paymodeName',
      key: 'paymodeName',
    },
    {
      title: '付款金额',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: '支付时间',
      dataIndex: 'payDate',
      key: 'payDate',
      width: 180,
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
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
          // scroll={{ x: 1600 }}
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
      <Modify ref={modifyRef} />
      <PaymentRead ref={readRef} />
      {contextHolder}
    </Content>
  );
};
export default Customer;
