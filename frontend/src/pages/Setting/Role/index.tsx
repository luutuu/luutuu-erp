import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import { Button, Divider, Popconfirm, Switch, TableColumnsType } from 'antd';
import { Content } from 'antd/es/layout/layout';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import Modify, { ModifyRoleRefProvideMembers } from './Modify';
import { PlusOutlined } from '@ant-design/icons';
import { readRoleList, removeRole, RoleListItemTypedef } from '@/apis/setting/role';
import RoleTable, { RoleTableProvideMembers } from './RoleTable';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '角色名称',
  },
];

const Role: React.FC = () => {
  const searchParams = useRef<{ [key: string]: any }>({});
  const roleTableRef = useRef<RoleTableProvideMembers>(null);
  const createOrUpdateRoleRef = useRef<ModifyRoleRefProvideMembers>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const onSearch = async (params: any) => {
    searchParams.current = params;
    await refreshTable();
  };

  const refreshTable = async () => {
    setLoading(true);
    try {
      await roleTableRef.current?.refreshTable(searchParams.current);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const onCreate = () => {
    createOrUpdateRoleRef.current?.openCreate();
  };
  const onUpdate = (record: RoleListItemTypedef) => {
    createOrUpdateRoleRef.current?.openUpdate(record);
  };

  const onRemove = async (record: RoleListItemTypedef) => {
    await removeRole({ _id: record._id });
    await refreshTable();
  };

  const tableColumns: TableColumnsType<RoleListItemTypedef> = [
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '备注',
      dataIndex: 'desc',
      key: 'desc',
    },
    {
      title: '是否启用',
      dataIndex: 'enable',
      key: 'enable',
      render: (value, record) => <Switch value={value} />,
    },
    {
      title: '更新时间',
      dataIndex: 'updatetime',
      key: 'updatetime',
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '创建时间',
      dataIndex: 'createtime',
      key: 'createtime',
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      dataIndex: '_id',
      key: '_id',
      width: 180,
      render: (value, record, index) => {
        return (
          <>
            <Button color="orange" variant="link" style={{ padding: 0 }} onClick={() => onUpdate(record)}>
              修改
            </Button>
            <Divider type="vertical" />
            <Popconfirm
              title="警告"
              description={
                <span>
                  确认删除该条记录？
                  <br />
                  请确保该角色未关联任何组织/人员。
                </span>
              }
              onConfirm={() => onRemove(record)}
              placement={'topLeft'}
            >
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
        <RoleTable ref={roleTableRef} columns={tableColumns} />
      </Content>
      <Modify ref={createOrUpdateRoleRef} onChange={refreshTable} />
    </Content>
  );
};
export default Role;
