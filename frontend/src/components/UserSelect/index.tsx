import { UserItemTypedef } from '@/apis/setting/user';
import { UserTable, UserTableRefProvideMembers } from '@/pages/Setting/Org/UserTable';
import { TableColumnsType } from 'antd';
import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '../TableSearch';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '用户名',
    placeholder: '输入用户名查询',
  },
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'phone',
    label: '手机号',
    placeholder: '输入手机号查询',
  },
];

export interface UserSelectProvideMembers {
  getSelectedRows: () => UserItemTypedef[];
}
export interface UserSelectPropsTypedef {}

export const UserSelect = forwardRef<UserSelectProvideMembers, UserSelectPropsTypedef>(
  ({}: UserSelectPropsTypedef, ref) => {
    const userTableRef = useRef<UserTableRefProvideMembers>(null);
    const [loading, setLoading] = useState(false);
    const [selectedRows, setSelectedRows] = useState<UserItemTypedef[]>([]);

    useImperativeHandle(ref, () => ({
      getSelectedRows: () => {
        return selectedRows;
      },
    }));

    const onUserSelect = (selectedRowKeys: React.Key[], selectedRows: UserItemTypedef[]) => {
      setSelectedRows(selectedRows);
    };
    const userTableColumns: TableColumnsType<UserItemTypedef> = [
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
    const onSearch = () => {};
    return (
      <>
        <TableSearch options={searchOptions} onFinish={onSearch} loading={loading} />
        <UserTable ref={userTableRef} isSelect={true} columns={userTableColumns} onSelect={onUserSelect} />
      </>
    );
  }
);
