import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Table, TableColumnsType, Tag } from 'antd';
import { TableRowSelection } from 'antd/es/table/interface';
import { ProductCategoriesItemDataType, productCategoryBelongTo } from '@/redux/product/category.slice';
import { listCategory, ListCategoryParamsTypedef } from '@/apis/category';

export interface CateGoriesSelectTableProps {
  belongTo: string;
  selectRowKeys?: string[];
  multiple?: boolean;
  onSelect?: (selectedRowKeys: React.Key[], selectedRows: ProductCategoriesItemDataType[]) => void;
}

export interface CateGoriesSelectTableRefProvideMembers {
  reload: () => Promise<void>;
  refreshTable: (_searchParams?: { [key: string]: any }) => Promise<void>;
  unSelectRowKey: (key: React.Key) => void;
  setSelectedRows: (selectedRows: ProductCategoriesItemDataType[]) => void;
}

export const CateGoriesSelectTable = React.memo(
  forwardRef<CateGoriesSelectTableRefProvideMembers, CateGoriesSelectTableProps>(
    ({ onSelect, selectRowKeys, multiple, belongTo }: CateGoriesSelectTableProps, ref) => {
      const [dataSource, setDataSource] = useState<ProductCategoriesItemDataType[]>([]);
      const [loading, setLoading] = useState(false);
      const [totalSize, setTotalSize] = useState(0);
      const [pageNo, setPageNo] = useState(1);
      const [pageSize, setPageSize] = useState(10);
      const searchParams = useRef<ListCategoryParamsTypedef>({});

      const onPageChange = (pageNo: number, pageSize: number) => {
        setPageNo(pageNo);
        setPageSize(pageSize);
      };

      const refreshTable = async (_searchParams?: ListCategoryParamsTypedef) => {
        setLoading(true);
        try {
          if (_searchParams) {
            searchParams.current = _searchParams;
          }
          const { data } = await listCategory({
            ...searchParams,
            enable: true,
            pageNo,
            pageSize,
            belongTo: belongTo,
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
      }, [pageNo, pageSize]);

      useImperativeHandle(ref, () => ({
        reload: () => {
          return refreshTable();
        },
        refreshTable,
        setSelectedRows: (selectedRows: ProductCategoriesItemDataType[]) => {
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

      const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>(selectRowKeys || []);
      const [selectedRows, setSelectedRows] = useState<ProductCategoriesItemDataType[]>([]);
      const _rowSelection: TableRowSelection<ProductCategoriesItemDataType> = useMemo(() => {
        return {
          type: multiple ? 'checkbox' : 'radio',
          preserveSelectedRowKeys: true,
          selectedRowKeys: selectedRowKeys,
          onChange: (selectedRowKeys: React.Key[], selectedRows: ProductCategoriesItemDataType[]) => {
            setSelectedRowKeys(selectedRowKeys);
            setSelectedRows(selectedRows);
            if (onSelect) onSelect(selectedRowKeys, selectedRows);
          },
        };
      }, [onSelect, selectedRowKeys]);

      const rowSelection = _rowSelection;

      const columns = useMemo<TableColumnsType<ProductCategoriesItemDataType>>(() => {
        return [
          {
            title: '名称',
            dataIndex: 'name',
            key: 'name',
            render(value, record, index) {
              return <Tag color={record.color}>{value}</Tag>;
            },
          },
          {
            title: '备注',
            dataIndex: 'desc',
            key: 'desc',
          },
        ];
      }, []);

      return (
        <Table<ProductCategoriesItemDataType>
          columns={columns}
          dataSource={dataSource}
          rowKey={'_id'}
          size={'small'}
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            total: totalSize,
            showSizeChanger: true,
            showQuickJumper: true,
            size: 'small',
            pageSize: pageSize,
            current: pageNo,
            onChange: onPageChange,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      );
    }
  ),
  (prev, next) => prev === next
);
