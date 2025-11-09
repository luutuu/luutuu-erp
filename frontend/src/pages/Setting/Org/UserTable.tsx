import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { ReadOrgResponseData } from "@/apis/setting/org.ts";
import { Table, TableColumnsType } from "antd";
import { RoleListItemTypedef } from "@/apis/setting/role.ts";
import { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from "@/components/TableSearch";
import { readUserListByOrgId, ReadUserListByOrgIdParams, UserItemTypedef } from "@/apis/setting/user.ts";
import { TableRowSelection } from "antd/es/table/interface";

export interface UserTableProps {
  selectOrgId?: string;
  columns: TableColumnsType<UserItemTypedef>;
  isSelect?: boolean;
  onSelect?: (selectedRowKeys: React.Key[], selectedRows: UserItemTypedef[]) => void;
}

export interface UserTableRefProvideMembers {
  reload: () => Promise<void>;
  refreshTable: (_searchParams?: { [key: string]: any }) => Promise<void>;
  unSelectRowKey: (key: React.Key) => void;
  setSelectedRows: (selectedRows: UserItemTypedef[]) => void;
}

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    label: "角色名称",
    name: "name",
    type: TableSearchFormItemTypeEnum.INPUT,
  },
];

export const UserTable = React.memo(
  forwardRef<UserTableRefProvideMembers, UserTableProps>(
    ({ selectOrgId, columns, isSelect, onSelect }: UserTableProps, ref) => {
      const [dataSource, setDataSource] = useState<UserItemTypedef[]>([]);
      const [loading, setLoading] = useState(false);
      const [totalSize, setTotalSize] = useState(0);
      const [pageNo, setPageNo] = useState(1);
      const [pageSize, setPageSize] = useState(10);
      const searchParams = useRef<any>({});

      const onPageChange = (pageNo: number, pageSize: number) => {
        setPageNo(pageNo);
        setPageSize(pageSize);
      };

      const refreshTable = async (_searchParams?: ReadUserListByOrgIdParams) => {
        setLoading(true);
        try {
          searchParams.current = _searchParams || {};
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

      const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
      const [selectedRows, setSelectedRows] = useState<UserItemTypedef[]>([]);
      const _rowSelection: TableRowSelection<UserItemTypedef> = useMemo(() => {
        return {
          type: "checkbox",
          preserveSelectedRowKeys: true,
          selectedRowKeys: selectedRowKeys,
          onChange: (selectedRowKeys: React.Key[], selectedRows: UserItemTypedef[]) => {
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
        <Table<UserItemTypedef>
          columns={columns}
          dataSource={dataSource}
          rowKey={"_id"}
          size={isSelect ? "small" : "middle"}
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            total: totalSize,
            showSizeChanger: true,
            showQuickJumper: true,
            size: isSelect ? "small" : "default",
            pageSize: pageSize,
            current: pageNo,
            onChange: onPageChange,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      );
    }
  ),
  (prev, next) => prev.selectOrgId === next.selectOrgId
);
