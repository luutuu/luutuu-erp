import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from "@/components/TableSearch";
import { Button, Divider, Popconfirm, Switch, Table, TableColumnsType } from "antd";
import { Content } from "antd/es/layout/layout";
import { useCallback, useEffect, useRef, useState } from "react";
// import CreateOrUpdateMenu, { CreateOrUpdateMenuRefProvideMembers } from "./CreateOrUpdate";
import dayjs from "dayjs";
import { readTenantList, TenantListItemTypedef, TenantPlanTypeEnum, TenantPlanTypeText } from "@/apis/setting/tenant";
import UpdateTenant, { UpdateTenantRefProvideMembers } from "./Update";

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: "name",
    label: "租户名称",
  },
];

const Tenant: React.FC = () => {
  const searchParams = useRef<{ [key: string]: any }>({});
  const updateTenantRef = useRef<UpdateTenantRefProvideMembers>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [dataSource, setDataSource] = useState<TenantListItemTypedef[]>();
  const [pageNo, setPageNo] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalSize, setTotalSize] = useState<number>(0);

  const onSearch = async (params: any) => {
    searchParams.current = params;
    await refreshTable();
  };

  const refreshTable = useCallback(async () => {
    setLoading(true);
    try {
      const responseData = await readTenantList({ pageNo, pageSize, ...(searchParams.current || {}) });
      if (responseData.success && responseData.data) {
        setDataSource(responseData.data.rows);
        setTotalSize(responseData.data.total);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [pageNo, pageSize]);

  useEffect(() => {
    refreshTable();
  }, [pageNo, pageSize]);

  const onCreateOrUpdate = (record: TenantListItemTypedef) => {
    updateTenantRef.current?.open(record);
  };

  const onRemove = async (record: TenantListItemTypedef) => {
    refreshTable();
  };

  const onPageChange = (pageNo: number, pageSize: number) => {
    setPageNo(pageNo);
    setPageSize(pageSize);
  };

  const tableColumns: TableColumnsType<TenantListItemTypedef> = [
    {
      title: "租户名称",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "方案",
      dataIndex: "plan",
      key: "plan",
      render: (value: TenantPlanTypeEnum) => {
        return TenantPlanTypeText[value];
      },
    },
    {
      title: "是否启用",
      dataIndex: "enable",
      key: "enable",
      render: (value, record) => <Switch value={value} />,
    },
    {
      title: "更新时间",
      dataIndex: "updatetime",
      key: "updatetime",
      render: (value: string) => dayjs(value).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      title: "创建时间",
      dataIndex: "createtime",
      key: "createtime",
      render: (value: string) => dayjs(value).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      title: "操作",
      dataIndex: "_id",
      key: "_id",
      width: 100,
      render: (value, record, index) => {
        return (
          <>
            <Button color="orange" variant="link" style={{ padding: 0 }} onClick={() => onCreateOrUpdate(record)}>
              修改
            </Button>
          </>
        );
      },
    },
  ];

  return (
    <Content style={{ padding: "24px" }}>
      <TableSearch options={searchOptions} onFinish={onSearch} loading={loading} />
      <Content className="table-content">
        <Table<TenantListItemTypedef>
          columns={tableColumns}
          dataSource={dataSource}
          rowKey={"_id"}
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
      </Content>
      <UpdateTenant ref={updateTenantRef} onChange={refreshTable} />
    </Content>
  );
};
export default Tenant;
