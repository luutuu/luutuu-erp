import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Table, TableColumnsType } from 'antd';
import { TableRowSelection } from 'antd/es/table/interface';
import { CustomerListItemDataType, listCustomer, ListCustomerParamsTypedef } from '@/apis/customer';

export interface CustomerTableProps {
  multiple?: boolean;
  selectOrgId?: string;
  selectRowKeys?: string[];
  columns?: TableColumnsType<CustomerListItemDataType>;
  onSelect?: (selectedRowKeys: React.Key[], selectedRows: CustomerListItemDataType[]) => void;
}

export interface CustomerTableRefProvideMembers {
  reload: () => Promise<void>;
  refreshTable: (_searchParams?: { [key: string]: any }) => Promise<void>;
  unSelectRowKey: (key: React.Key) => void;
  setSelectedRows: (selectedRows: CustomerListItemDataType[]) => void;
}

export const defaultColumns: TableColumnsType<CustomerListItemDataType> = [
  {
    title: '客户名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '描述',
    dataIndex: 'desc',
    key: 'desc',
  },
];

export const CustomerSelectTable = forwardRef<CustomerTableRefProvideMembers, CustomerTableProps>(
  ({ selectOrgId, columns = defaultColumns, onSelect, multiple = true, selectRowKeys }: CustomerTableProps, ref) => {
    const [dataSource, setDataSource] = useState<CustomerListItemDataType[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalSize, setTotalSize] = useState(0);
    const [pageNo, setPageNo] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>(selectRowKeys || []);
    const [selectedRows, setSelectedRows] = useState<CustomerListItemDataType[]>([]);
    const searchParams = useRef<any>({});

    const onPageChange = (pageNo: number, pageSize: number) => {
      setPageNo(pageNo);
      setPageSize(pageSize);
    };

    const refreshTable = async (_searchParams?: ListCustomerParamsTypedef) => {
      setLoading(true);
      try {
        if (_searchParams) {
          searchParams.current = _searchParams;
        }
        const { data } = await listCustomer({
          ...(searchParams.current || {}),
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
      setSelectedRows: (selectedRows: CustomerListItemDataType[]) => {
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
    const rowSelection: TableRowSelection<CustomerListItemDataType> = useMemo(() => {
      return {
        type: multiple ? 'checkbox' : 'radio',
        preserveSelectedRowKeys: true,
        selectedRowKeys: selectedRowKeys,
        onChange: (selectedRowKeys: React.Key[], selectedRows: CustomerListItemDataType[]) => {
          setSelectedRowKeys(selectedRowKeys);
          setSelectedRows(selectedRows);
          if (onSelect) onSelect(selectedRowKeys, selectedRows);
        },
      };
    }, [onSelect, selectedRowKeys]);

    const handleRowClick = (record: CustomerListItemDataType) => {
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
      <Table<CustomerListItemDataType>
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
