import { deleteProject, listProject, ListProjectsQueryParams, ProjectItemTypedef } from '@/apis/setting/projects';
import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Table, Switch, Divider, Popconfirm } from 'antd';
import { Content } from 'antd/es/layout/layout';
import { ColumnsType } from 'antd/es/table';
import { useEffect, useRef, useState } from 'react';
import { ModifyProject, ModifyProjectProvideMembers } from './Modify';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '名称',
    placeholder: '输入名称查询',
  },
];

const Projects: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState<ProjectItemTypedef[]>([]);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalSize, setTotalSize] = useState(0);
  const searchParams = useRef<ListProjectsQueryParams>({});
  const modifyProjectRef = useRef<ModifyProjectProvideMembers>(null);

  const onSearch = async (params: ListProjectsQueryParams) => {
    searchParams.current = params;
    await refreshTable();
  };

  const onAddProject = () => {
    modifyProjectRef.current?.open();
  };

  const refreshTable = async () => {
    setLoading(true);
    try {
      const { data } = await listProject({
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
  }, [pageNo, pageSize]);

  const onProjectRemove = async (record: ProjectItemTypedef) => {
    await deleteProject({
      _id: record._id,
    });
    refreshTable();
  };

  const onProjectUpdate = (record: ProjectItemTypedef) => {
    modifyProjectRef.current?.open(record);
  };

  const columns: ColumnsType<ProjectItemTypedef> = [
    {
      title: '序号',
      render: (value: string, record: ProjectItemTypedef, index: number) => {
        return index + 1;
      },
    },
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '排序',
      dataIndex: 'index',
      key: 'index',
    },
    {
      title: '是否启用',
      dataIndex: 'enable',
      key: 'enable',
      render: (value) => <Switch value={value} />,
    },
    {
      title: '操作',
      dataIndex: '_id',
      key: '_id',
      width: 140,
      render: (value, record, index) => {
        return (
          <>
            <Button color="orange" variant="link" style={{ padding: 0 }} onClick={() => onProjectUpdate(record)}>
              修改
            </Button>
            <Divider type="vertical" />
            <Popconfirm
              title="警告"
              description={<span>确认删除该项目？</span>}
              onConfirm={() => onProjectRemove(record)}
              placement={'topLeft'}
            >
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

  const onFinish = () => {
    refreshTable();
  };

  return (
    <Content style={{ padding: '24px' }}>
      <TableSearch
        options={searchOptions}
        onFinish={onSearch}
        loading={loading}
        extraBtns={[
          <Button key={1} color="cyan" variant="solid" icon={<PlusOutlined />} loading={loading} onClick={onAddProject}>
            添加
          </Button>,
        ]}
      />
      <Content className="table-content">
        <Table<ProjectItemTypedef>
          columns={columns}
          dataSource={tableData}
          rowKey={'_id'}
          loading={loading}
          style={{ width: '100%' }}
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
      <ModifyProject ref={modifyProjectRef} onFinish={onFinish} />
    </Content>
  );
};
export default Projects;
