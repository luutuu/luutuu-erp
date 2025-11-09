import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from "@/components/TableSearch";
import { Button, Divider, Popconfirm, Switch, Table, TableColumnsType } from "antd";
import { Content } from "antd/es/layout/layout";
import { useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { ModifySupplier, ModifySupplierProvideMembers } from "./Modify";
import { listSupplier, removeSupplier, SupplierContractTypeObject, SupplierListItemDataType } from "@/apis/supplier";

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: "name",
    label: "供应商名称",
    placeholder: "输入供应商名称查询",
  },
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: "contactUser",
    label: "联系人",
    placeholder: "输入联系人查询",
  },
];

const Supplier: React.FC = () => {
  const searchParams = useRef<{ [key: string]: any }>({});
  const [tableData, setTableData] = useState<SupplierListItemDataType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalSize, setTotalSize] = useState(0);
  const modifySupplierRef = useRef<ModifySupplierProvideMembers>(null);

  const onSearch = async (params: any) => {
    searchParams.current = params;
    await refreshTable();
  };

  const refreshTable = async () => {
    setLoading(true);
    try {
      const { data } = await listSupplier({
        ...searchParams.current,
        pageNo,
        pageSize,
      });
      if (data && data.rows) {
        setTableData(data.rows);
        setTotalSize(data.total);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    refreshTable();
  }, []);

  const onCreate = () => {
    modifySupplierRef.current?.open();
  };

  const onUpdate = (record: SupplierListItemDataType) => {
    modifySupplierRef.current?.open(record);
  };

  const onRemove = async (record: SupplierListItemDataType) => {
    await removeSupplier({
      _id: record._id,
    });
    return refreshTable();
  };

  const tableColumns: TableColumnsType<SupplierListItemDataType> = [
    {
      title: "供应商名称",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "负责人",
      dataIndex: "managerName",
      key: "managerName",
    },
    {
      title: "联系人",
      dataIndex: "contactUser",
      key: "contactUser",
    },
    {
      title: "联系类型",
      dataIndex: "contactType",
      key: "contactType",
      render(value, record, index) {
        return SupplierContractTypeObject[+value as unknown as keyof typeof SupplierContractTypeObject] || "-";
      },
    },
    {
      title: "联系方式",
      dataIndex: "contact",
      key: "contact",
    },
    {
      title: "备注",
      dataIndex: "desc",
      key: "desc",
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
      title: "是否启用",
      dataIndex: "enable",
      key: "enable",
      render: (value) => <Switch value={value} />,
    },
    {
      title: "操作",
      dataIndex: "_id",
      key: "_id",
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

  const onPageChange = (pageNo: number, pageSize: number) => {
    setPageNo(pageNo);
    setPageSize(pageSize);
  };

  return (
    <Content style={{ padding: "24px" }}>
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
        <Table<SupplierListItemDataType>
          columns={tableColumns}
          dataSource={tableData}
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
      <ModifySupplier ref={modifySupplierRef} onFinish={refreshTable} />
    </Content>
  );
};
export default Supplier;
