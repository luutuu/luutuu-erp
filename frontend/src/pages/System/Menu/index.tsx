import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from "@/components/TableSearch";
import { selectMenus } from "@/redux/setting";
import { readSystemMenuAction, removeSystemMenuAction } from "@/redux/setting/menu.actions";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { Button, Divider, Popconfirm, Switch, Table, TableColumnsType } from "antd";
import { Content } from "antd/es/layout/layout";
import { useEffect, useMemo, useRef, useState } from "react";
import CreateOrUpdateMenu, { CreateOrUpdateMenuRefProvideMembers } from "./CreateOrUpdate";
import dayjs from "dayjs";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { MenuListDataType } from "@/redux/setting/menu.slice";
import { cleanMenuSession } from "@/apis/setting";

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '菜单名称'
  },
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'value',
    label: '菜单值'
  },
]

const MenuSetting: React.FC = () => {
  const searchParams = useRef<{[key: string]: any}>({});
  const [cleanMenuSessionLoading, setCleanMenuSessionLoading] = useState(false);
  const dispatch = useAppDispatch();
  const { loading, data: dataSource } = useAppSelector(selectMenus);
  const createOrUpdateRef = useRef<CreateOrUpdateMenuRefProvideMembers>(null);

  const onSearch = async (params: any) => {
    searchParams.current = params;
    await refreshTable();
  }

  const refreshTable = async () => {
    await dispatch(readSystemMenuAction(searchParams.current));
  }

  const onCleanMenuSession = async () => {
    setCleanMenuSessionLoading(true);
    await cleanMenuSession();
    setCleanMenuSessionLoading(false);
  }

  useEffect(() => {
    refreshTable();
  }, [])

  const onCreate = (pid: string) => {
    createOrUpdateRef.current?.openCreate(pid);
  }

  const onUpdate = (record: MenuListDataType) => {
    createOrUpdateRef.current?.openUpdate(record);
  }

  const onRemove = async (record: MenuListDataType) => {
    await dispatch(removeSystemMenuAction({ _id: record._id }));
    return refreshTable();
  }

  const tableColumns: TableColumnsType<MenuListDataType> = [
    {
      title: '菜单名称',
      dataIndex: 'name',
      key: 'name',
      minWidth: 180
    },
    {
      title: '菜单值',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: '排序',
      dataIndex: 'index',
      key: 'index'
    },
    {
      title: '是否启用',
      dataIndex: 'enable',
      key: 'enable',
      render: (value) => <Switch value={value} />
    },
    {
      title: '更新时间',
      dataIndex: 'updatetime',
      key: 'updatetime',
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
    },
    {
      title: '创建时间',
      dataIndex: 'createtime',
      key: 'createtime',
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
    },
    {
      title: '操作',
      dataIndex: '_id',
      key: '_id',
      width: 200,
      render: (_value, record) => {
        return (
          <>
            <Button color="primary" variant="link" style={{ padding: 0 }} onClick={() => onCreate(record._id)}>
              添加
            </Button>
            <Divider type="vertical" />
            <Button color="orange" variant="link" style={{ padding: 0 }} onClick={() => onUpdate(record)}>
              修改
            </Button>
            <Divider type="vertical" />
            <Popconfirm
              title="警告"
              description="确认删除该条记录？"
              onConfirm={() => onRemove(record)}
            >
              <Button color="danger" variant="link" style={{ padding: 0 }}>
                删除
              </Button>
            </Popconfirm>
          </>
        )
      }
    },
  ];

  return (
    <Content style={{ padding: '24px' }}>
      <TableSearch options={searchOptions} onFinish={onSearch} loading={loading} extraBtns={[
        <Button key={1} color="cyan" variant="solid" icon={<PlusOutlined />} loading={loading} onClick={() => onCreate('0')}>
          添加
        </Button>,
        <Button key={2} danger icon={<DeleteOutlined />} loading={cleanMenuSessionLoading} onClick={() => onCleanMenuSession()}>
          清除缓存
        </Button>
      ]} />
      <Content className="table-content">
        <Table<MenuListDataType>
          columns={tableColumns}
          dataSource={dataSource}
          rowKey={'_id'}
          pagination={false}
        />
      </Content>
      <CreateOrUpdateMenu ref={createOrUpdateRef} onChange={refreshTable}  />
    </Content>
  )
}
export default MenuSetting;
