import { Table, TableColumnsType } from "antd";
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { readRoleList, RoleListItemTypedef } from "@/apis/setting/role";
import { TableRowSelection } from "antd/es/table/interface";

export interface RoleTableProps {
  isSelect?: boolean;
  columns: TableColumnsType<RoleListItemTypedef>;
  onSelect?: (selectedRowKeys: React.Key[], selectedRows: RoleListItemTypedef[]) => void;
}

export interface RoleTableProvideMembers {
  refreshTable: (_searchParams?: { [key: string]: any }) => Promise<void>;
  unSelectRowKey: (key: React.Key) => void;
  setSelectedRows: (selectedRows: RoleListItemTypedef[]) => void;
}

const RoleTable = forwardRef<RoleTableProvideMembers, RoleTableProps>(
  ({ isSelect = false, columns, onSelect }, ref) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [dataSource, setDataSource] = useState<RoleListItemTypedef[]>();
    const [pageNo, setPageNo] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [totalSize, setTotalSize] = useState<number>(0);
    const searchParams = useRef<{ [key: string]: any }>({});
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [selectedRows, setSelectedRows] = useState<RoleListItemTypedef[]>([]);

    const refreshTable = useCallback(
      async (_searchParams?: { [key: string]: any }) => {
        setLoading(true);
        try {
          searchParams.current = _searchParams || {};
          const responseData = await readRoleList({
            pageNo,
            pageSize,
            ...(searchParams.current || {}),
          });
          if (responseData.success && responseData.data) {
            setDataSource(responseData.data.rows);
            setTotalSize(responseData.data.total);
          }
        } catch (e) {
          console.error(e);
        }
        setLoading(false);
      },
      [pageNo, pageSize, searchParams]
    );

    useImperativeHandle(
      ref,
      (): RoleTableProvideMembers => ({
        refreshTable,
        setSelectedRows: (selectedRows: RoleListItemTypedef[]) => {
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
      })
    );

    useEffect(() => {
      refreshTable();
    }, [pageNo, pageSize]);

    const onPageChange = (pageNo: number, pageSize: number) => {
      setPageNo(pageNo);
      setPageSize(pageSize);
    };

    const _rowSelection: TableRowSelection<RoleListItemTypedef> = useMemo(() => {
      return {
        type: "checkbox",
        preserveSelectedRowKeys: true,
        selectedRowKeys: selectedRowKeys,
        onChange: (selectedRowKeys: React.Key[], selectedRows: RoleListItemTypedef[]) => {
          setSelectedRowKeys(selectedRowKeys);
          setSelectedRows(selectedRows);
          if (onSelect) onSelect(selectedRowKeys, selectedRows);
        },
      };
    }, [onSelect, selectedRowKeys]);

    const rowSelection = useMemo(() => {
      return isSelect ? _rowSelection : undefined;
    }, [isSelect, _rowSelection]);

    return (
      <Table<RoleListItemTypedef>
        columns={columns}
        dataSource={dataSource}
        rowKey={"_id"}
        loading={loading}
        rowSelection={rowSelection}
        size={isSelect ? "small" : "middle"}
        pagination={{
          total: totalSize,
          showSizeChanger: true,
          showQuickJumper: true,
          pageSize: pageSize,
          current: pageNo,
          onChange: onPageChange,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />
    );
  }
);
export default RoleTable;
