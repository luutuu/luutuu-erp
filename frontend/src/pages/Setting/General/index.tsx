import { selectGeneral } from '@/redux/setting';
import { deleteCategoryAction, readSettingCategoryAction } from '@/redux/setting/general.actions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Divider,
  Flex,
  Menu,
  MenuProps,
  Popconfirm,
  Row,
  Switch,
  Table,
  TableColumnType,
  Typography,
} from 'antd';
import React, { use, useEffect, useRef, useState } from 'react';
import { ModifyCategory, ModifyCategoryProvideMembers } from './ModifyCategory';
import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import {
  deleteSettingItem,
  listSettings,
  ListSettingsQueryParams,
  SettingCategoryItemTypedef,
  SettingItemTypedef,
  SettingValueLabelMap,
} from '@/apis/setting/general';
import { ModifySetting, ModifySettingProvideMembers } from './ModifySetting';
import './index.css';
import { allCategoryItem } from '@/redux/setting/general.slice';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '名称',
    placeholder: '输入名称查询',
  },
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'key',
    label: 'key',
    placeholder: '输入key查询',
  },
];

const Setting: React.FC = () => {
  const dispatch = useAppDispatch();
  const modifyCategoryRef = useRef<ModifyCategoryProvideMembers>(null);
  const modifySettingRef = useRef<ModifySettingProvideMembers>(null);
  const { dataCategory } = useAppSelector(selectGeneral);
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState<SettingItemTypedef[]>([]);
  const [totalSize, setTotalSize] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [pageNo, setPageNo] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([allCategoryItem._id]);
  const searchParams = useRef<ListSettingsQueryParams>({});

  const refreshTable = async () => {
    setLoading(true);
    try {
      const { data } = await listSettings({
        ...searchParams.current,
        categoryId: selectedKeys[0] === allCategoryItem._id ? undefined : selectedKeys[0],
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

  const onAddCategory = () => {
    modifyCategoryRef.current?.open();
  };

  const onEditCategory = (category: SettingCategoryItemTypedef) => {
    modifyCategoryRef.current?.open(category);
  };

  const onRemoveCategory = async (category: SettingCategoryItemTypedef) => {
    await dispatch(deleteCategoryAction({ _id: category._id }));
    if (selectedKeys.includes(category._id)) setSelectedKeys([allCategoryItem._id]);
  };

  useEffect(() => {
    dispatch(readSettingCategoryAction());
  }, []);

  useEffect(() => {
    refreshTable();
  }, [pageNo, pageSize, selectedKeys]);

  const onSearch = (params: ListSettingsQueryParams) => {
    searchParams.current = params || {};
    refreshTable();
  };

  const onAddSetting = () => {
    modifySettingRef.current?.open();
  };
  const onUpdateSetting = (record: SettingItemTypedef) => {
    modifySettingRef.current?.open(record);
  };
  const onRemoveSetting = async (record: SettingItemTypedef) => {
    await deleteSettingItem({
      _id: record._id,
    });
    refreshTable();
  };

  const columns: TableColumnType<SettingItemTypedef>[] = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'key',
      dataIndex: 'key',
      key: 'key',
    },
    {
      title: 'value',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render(value, record, index) {
        return SettingValueLabelMap[+value as keyof typeof SettingValueLabelMap];
      },
    },
    {
      title: '备注',
      dataIndex: 'desc',
      key: 'desc',
    },
    {
      title: '是否启用',
      dataIndex: 'enable',
      key: 'enable',
      render(value, record, index) {
        return <Switch value={value} />;
      },
    },
    {
      title: '操作',
      dataIndex: '_id',
      key: '_id',
      width: 140,
      render: (value, record, index) => {
        return (
          <>
            <Button color="orange" variant="link" style={{ padding: 0 }} onClick={() => onUpdateSetting(record)}>
              修改
            </Button>
            <Divider type="vertical" />
            <Popconfirm
              title="警告"
              description={
                <span>
                  确认删除该设置？
                  <br />
                  请确认系统中不会使用到该设置。
                </span>
              }
              onConfirm={() => onRemoveSetting(record)}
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

  const onMenuSelect: MenuProps['onSelect'] = ({ selectedKeys }) => {
    setSelectedKeys(selectedKeys);
  };

  const onPageChange = (pageNo: number, pageSize: number) => {
    setPageNo(pageNo);
    setPageSize(pageSize);
  };

  const onFinish = () => {
    refreshTable();
  };

  return (
    <Flex wrap={false} style={{ height: '100%', padding: '24px' }}>
      <Flex vertical flex={'0 1 250px'} className="hover-block">
        {/* 左侧分类菜单 */}
        <Flex flex={'0 1 auto'} style={{ padding: '24px' }} justify="space-between" align="center">
          <Typography.Title level={3} style={{ margin: 0 }}>
            分类
          </Typography.Title>
          <Button type="primary" size="small" shape="circle" onClick={onAddCategory} icon={<PlusOutlined />} />
        </Flex>
        <Flex flex={'1  1 auto'} style={{ overflow: 'auto' }}>
          <Menu
            style={{ width: '100%' }}
            defaultSelectedKeys={[allCategoryItem._id]}
            selectedKeys={selectedKeys}
            onSelect={onMenuSelect}
          >
            {dataCategory.map((item) => (
              <Menu.Item key={item._id} className="category-item">
                <span>{item.name}</span>
                <span className="category-item-action" onClick={(e) => e.stopPropagation()}>
                  <EditOutlined onClick={() => onEditCategory(item)} />
                  <Divider type="vertical" />
                  <Popconfirm
                    title="警告"
                    description={<span>确认删除该设置分类？</span>}
                    onConfirm={() => onRemoveCategory(item)}
                    placement={'topLeft'}
                  >
                    <DeleteOutlined />
                  </Popconfirm>
                </span>
              </Menu.Item>
            ))}
          </Menu>
        </Flex>
      </Flex>
      <Flex vertical flex={'1 1 auto'} style={{ marginLeft: '18px' }}>
        <Flex flex={'0 1 auto'}>
          <TableSearch
            options={searchOptions}
            onFinish={onSearch}
            loading={loading}
            extraBtns={[
              <Button
                key={1}
                color="cyan"
                variant="solid"
                icon={<PlusOutlined />}
                loading={loading}
                onClick={onAddSetting}
              >
                添加
              </Button>,
            ]}
          />
        </Flex>
        <Flex flex={'1 1 auto'} style={{ marginTop: '18px', padding: '24px' }} className="hover-block">
          <Table<SettingItemTypedef>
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
        </Flex>
      </Flex>
      <ModifyCategory ref={modifyCategoryRef} />
      <ModifySetting ref={modifySettingRef} onFinish={onFinish} categoryId={selectedKeys[0]} />
    </Flex>
  );
};
export default Setting;
