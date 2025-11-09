import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import { Button, Divider, Popconfirm, Switch, Table, TableColumnsType } from 'antd';
import { Content } from 'antd/es/layout/layout';
import { useEffect, useRef } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Modify } from './Modify';
import dayjs from 'dayjs';
import { selectPaymode } from '@/redux/setting';
import {
  addPaymodeAction,
  deletePaymodeAction,
  readPaymodeAction,
  updatePaymodeAction,
} from '@/redux/setting/paymode.actions';
import { PaymodeListItemDataType } from '@/apis/setting/paymode';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '名称',
    placeholder: '输入名称查询',
  },
];

export type TableDataItemTypedef = PaymodeListItemDataType;
export interface ModifyProps {}
export interface ModifyProvideMembers {
  open: (editForm?: PaymodeListItemDataType) => void;
  close: () => void;
}
export const pageStoreOptions = {
  selector: selectPaymode,
  readAction: readPaymodeAction,
  addAction: addPaymodeAction,
  deleteAction: deletePaymodeAction,
  updateAction: updatePaymodeAction,
};

const Customer: React.FC = () => {
  const dispatch = useAppDispatch();
  const modifyRef = useRef<ModifyProvideMembers>(null);
  const { loading, tableDataTotalSize, pageNo, pageSize, tableData } = useAppSelector(pageStoreOptions.selector);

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

  useEffect(() => {
    refreshTable();
  }, []);

  const onCreate = () => {
    modifyRef.current?.open();
  };

  const onRemove = async (record: TableDataItemTypedef) => {
    dispatch(pageStoreOptions.deleteAction({ _id: record._id }));
  };

  const tableColumns: TableColumnsType<TableDataItemTypedef> = [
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
      title: '是否默认',
      dataIndex: 'isDefault',
      key: 'isDefault',
      width: 100,
      render: (value) => <Switch value={value} />,
    },
    {
      title: '是否启用',
      dataIndex: 'enable',
      key: 'enable',
      width: 100,
      render: (value) => <Switch value={value} />,
    },
    {
      title: '操作',
      dataIndex: '_id',
      key: '_id',
      fixed: 'right',
      width: 120,
      render: (_value, record) => {
        return (
          <>
            <Button color="orange" variant="link" style={{ padding: 0 }} onClick={() => onUpdate(record)}>
              修改
            </Button>
            <Divider type="vertical" />
            <Popconfirm title="警告" description="确认删除该条记录？" onConfirm={() => onRemove(record)}>
              <Button color="danger" variant="link" style={{ padding: 0 }}>
                删除
              </Button>
            </Popconfirm>
          </>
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
    </Content>
  );
};
export default Customer;
