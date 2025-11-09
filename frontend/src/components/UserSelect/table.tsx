import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ReadOrgResponseData } from '@/apis/setting/org.ts';
import { Table, TableColumnsType } from 'antd';
import { RoleListItemTypedef } from '@/apis/setting/role.ts';
import { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import { readUserListByOrgId, ReadUserListByOrgIdParams, UserItemTypedef } from '@/apis/setting/user.ts';
import { TableRowSelection } from 'antd/es/table/interface';

export interface UserTableProps {
  multiple?: boolean;
  selectOrgId?: string;
  selectRowKeys?: string[];
  columns?: TableColumnsType<UserItemTypedef>;
  onSelect?: (selectedRowKeys: React.Key[], selectedRows: UserItemTypedef[]) => void;
}

export interface UserTableRefProvideMembers {
  reload: () => Promise<void>;
  refreshTable: (_searchParams?: { [key: string]: any }) => Promise<void>;
  unSelectRowKey: (key: React.Key) => void;
  setSelectedRows: (selectedRows: UserItemTypedef[]) => void;
}

export const defaultColumns: TableColumnsType<UserItemTypedef> = [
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

export const UserSelectTable = forwardRef<UserTableRefProvideMembers, UserTableProps>(
  ({ selectOrgId, columns = defaultColumns, onSelect, multiple = true, selectRowKeys }: UserTableProps, ref) => {
    const [dataSource, setDataSource] = useState<UserItemTypedef[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalSize, setTotalSize] = useState(0);
    const [pageNo, setPageNo] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>(selectRowKeys || []);
    const [selectedRows, setSelectedRows] = useState<UserItemTypedef[]>([]);
    const searchParams = useRef<any>({});

    const onPageChange = (pageNo: number, pageSize: number) => {
      setPageNo(pageNo);
      setPageSize(pageSize);
    };

    const refreshTable = async (_searchParams?: ReadUserListByOrgIdParams) => {
      setLoading(true);
      try {
        if (_searchParams) {
          searchParams.current = _searchParams;
        }
        const { data } = await readUserListByOrgId({
          ...(searchParams.current || {}),
          orgId: selectOrgId,
          pageNo,
          pageSize,
        });
        if (data && data.rows) {
          setDataSource(data.rows);
          setTotalSize(data.total);
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };

    useEffect(() => {
      refreshTable();
    }, [selectOrgId, pageNo, pageSize]);

    useImperativeHandle(ref, () => ({
      reload: () => {
        return refreshTable();
      },
      refreshTable,
      setSelectedRows: (selectedRows: UserItemTypedef[]) => {
        setSelectedRowKeys(selectedRows.map((item) => item._id));
        setSelectedRows(selectedRows);
      },
      unSelectRowKey: (key: React.Key) => {
        selectedRowKeys.splice(selectedRowKeys.indexOf(key), 1);
        setSelectedRowKeys([...selectedRowKeys]);
        selectedRows.splice(
          selectedRows.findIndex((item) => item._id === key),
          1
        );
        setSelectedRows([...selectedRows]);
      },
    }));
    const rowSelection: TableRowSelection<UserItemTypedef> = useMemo(() => {
      return {
        type: multiple ? 'checkbox' : 'radio',
        preserveSelectedRowKeys: true,
        selectedRowKeys: selectedRowKeys,
        onChange: (selectedRowKeys: React.Key[], selectedRows: UserItemTypedef[]) => {
          setSelectedRowKeys(selectedRowKeys);
          setSelectedRows(selectedRows);
          if (onSelect) onSelect(selectedRowKeys, selectedRows);
        },
      };
    }, [onSelect, selectedRowKeys]);

    const handleRowClick = (record: UserItemTypedef) => {
      const key = record._id; // 假设数据中存在唯一标识字段id

      if (multiple) {
        const newSelectedRowKeys = selectedRowKeys.includes(key)
          ? selectedRowKeys.filter((item) => item !== key)
          : [...selectedRowKeys, key];

        const newSelectedRows = selectedRows.find((item) => item._id === key)
          ? selectedRows.filter((item) => item._id !== key)
          : [...selectedRows, record];

        setSelectedRowKeys(newSelectedRowKeys);
        setSelectedRows(newSelectedRows);
        if (onSelect) onSelect(newSelectedRowKeys, newSelectedRows);
      } else {
        setSelectedRowKeys([record._id]);
        setSelectedRows([record]);
        if (onSelect) onSelect([record._id], [record]);
      }
    };

    return (
      <Table<UserItemTypedef>
        columns={columns}
        dataSource={dataSource}
        rowKey={'_id'}
        size={'small'}
        loading={loading}
        rowSelection={rowSelection}
        onRow={(record) => ({ onClick: () => handleRowClick(record) })}
        pagination={{
          total: totalSize,
          size: 'small',
          pageSize: pageSize,
          current: pageNo,
          onChange: onPageChange,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />
    );
  }
);
