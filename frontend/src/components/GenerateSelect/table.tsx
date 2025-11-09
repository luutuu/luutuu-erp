import React, { ForwardedRef, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Table, TableColumnsType, Tag } from 'antd';
import { TableRowSelection } from 'antd/es/table/interface';

export type SelectPropsLoadFnTypedef<T, S> = (
  params: PaginationConvention.SearchParams & S
) => Promise<PaginationConvention.PaginationResponseTypedef<T[]>>;

export interface TableProps<T, S> {
  multiple?: boolean;
  selectOrgId?: string;
  selectRowKeys?: string[];
  columns?: TableColumnsType<T>;
  labelField: keyof T;
  onSelect?: (selectedRowKeys: React.Key[], selectedRows: T[]) => void;
  load: SelectPropsLoadFnTypedef<T, S>;
}

export interface TableRefProvideMembers<T, S> {
  reload: () => Promise<void>;
  refreshTable: (_searchParams?: S) => Promise<void>;
  unSelectRowKey: (key: React.Key) => void;
  setSelectedRows: (selectedRows: T[]) => void;
}

const TableOrigin = <T extends { [key: string]: any }, S extends { [key: string]: any }>(
  { selectOrgId, columns, onSelect, multiple, selectRowKeys, load, labelField }: TableProps<T, S>,
  ref: React.Ref<TableRefProvideMembers<T, S>>
) => {
  const [dataSource, setDataSource] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalSize, setTotalSize] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>(selectRowKeys || []);
  const [selectedRows, setSelectedRows] = useState<T[]>([]);
  const searchParams = useRef<Partial<S>>({});

  const onPageChange = (pageNo: number, pageSize: number) => {
    setPageNo(pageNo);
    setPageSize(pageSize);
  };

  const refreshTable = async (_searchParams?: S) => {
    setLoading(true);
    try {
      if (_searchParams) {
        searchParams.current = _searchParams;
      }
      const { data } = await load({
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
    setSelectedRows: (selectedRows: T[]) => {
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
  const rowSelection: TableRowSelection<T> = useMemo(() => {
    return {
      type: multiple ? 'checkbox' : 'radio',
      preserveSelectedRowKeys: true,
      selectedRowKeys: selectedRowKeys,
      onChange: (selectedRowKeys: React.Key[], selectedRows: T[]) => {
        setSelectedRowKeys(selectedRowKeys);
        setSelectedRows(selectedRows);
        if (onSelect) onSelect(selectedRowKeys, selectedRows);
      },
    };
  }, [onSelect, selectedRowKeys]);

  const handleRowClick = (record: T) => {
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
    <Table<T>
      columns={
        columns || [
          {
            title: '名称',
            dataIndex: labelField.toString(),
            key: labelField.toString(),
          },
        ]
      }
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
};

export const TableSelect = forwardRef(TableOrigin) as <T, S>(
  props: TableProps<T, S> & { ref?: ForwardedRef<TableRefProvideMembers<T, S>> }
) => ReturnType<typeof TableOrigin>;
