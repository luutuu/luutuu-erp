import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import { Button, Col, Divider, Flex, Popconfirm, Image, Switch, Table, TableColumnsType, Tag } from 'antd';
import { Content } from 'antd/es/layout/layout';
import { useEffect, useMemo, useRef } from 'react';
import dayjs from 'dayjs';
import { EllipsisOutlined, PlusOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { selectProduct } from '@/redux/product';
import { ProductItemDataTypedef } from '@/apis/product/product';
import { ModifyProduct, ModifyProductProvideMembers } from './ProductModify';
import { deleteProductAction, readProductAction } from '@/redux/product/product.actions';
import './index.css';

const Product: React.FC = () => {
  const dispatch = useAppDispatch();
  const modifyProductCategoriesRef = useRef<ModifyProductProvideMembers>(null);
  const { loading, tableDataTotalSize, pageNo, pageSize, tableData, searchParams } = useAppSelector(selectProduct);

  const onSearch = async (params: any) => {
    await dispatch(readProductAction(undefined, params));
  };

  const refreshTable = async () => {
    await dispatch(readProductAction());
  };

  useEffect(() => {
    refreshTable();
  }, []);

  const onCreate = () => {
    modifyProductCategoriesRef.current?.open();
  };

  const onUpdate = (record: ProductItemDataTypedef) => {
    modifyProductCategoriesRef.current?.open(record);
  };

  const onRemove = async (record: ProductItemDataTypedef) => {
    dispatch(deleteProductAction({ _id: record._id }));
  };

  const tableColumns: TableColumnsType<ProductItemDataTypedef> = useMemo(
    () => [
      {
        title: '序号',
        dataIndex: 'index', // 可以是任意不存在的字段名
        width: 50,
        render: (_, __, index) => index + 1, // index 是当前行的索引（从 0 开始）
      },
      {
        title: '产品图片',
        dataIndex: 'images',
        key: 'images',
        width: 100,
        render(value: ProductItemDataTypedef['images'], record, index) {
          return value ? (
            <Flex vertical={false} gap={4} style={{ cursor: 'pointer' }}>
              <Flex flex={0} className="product-table-img">
                <Image.PreviewGroup items={value.map((item) => item.url)}>
                  <Image height={36} src={`${value[0].url}?x-oss-process=image/resize,h_40`} />
                </Image.PreviewGroup>
              </Flex>
              {value.length > 1 && (
                <Flex flex={0} justify="center" align="center" style={{ width: '36px' }}>
                  +{value.length - 1}
                </Flex>
              )}
            </Flex>
          ) : (
            '-'
          );
        },
      },
      {
        title: '产品名称',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: '产品分类',
        dataIndex: 'category',
        key: 'category',
        render(value: ProductItemDataTypedef['category'], record, index) {
          return value ? <Tag color={value.color}>{value.name}</Tag> : '-';
        },
      },
      {
        title: '是否采购',
        dataIndex: 'isPurchase',
        key: 'isPurchase',
        render(value: ProductItemDataTypedef['isPurchase'], record, index) {
          return value ? <Tag color="green">是</Tag> : <Tag color="red">否</Tag>;
        },
      },
      {
        title: '供应商',
        dataIndex: 'supplier',
        key: 'supplier',
        render(value: ProductItemDataTypedef['supplier'], record, index) {
          return value ? value.name : '-';
        },
      },
      {
        title: '单位',
        dataIndex: 'unit',
        key: 'unit',
      },
      {
        title: '库存',
        dataIndex: 'stock',
        key: 'stock',
      },
      {
        title: '预警数量',
        dataIndex: 'stockWarning',
        key: 'stockWarning',
      },
      {
        title: '价格',
        dataIndex: 'price',
        key: 'price',
      },
      {
        title: '成本',
        dataIndex: 'cost',
        key: 'cost',
      },
      {
        title: '备注',
        dataIndex: 'desc',
        key: 'desc',
        width: 200,
      },
      {
        title: '更新时间',
        dataIndex: 'updatetime',
        key: 'updatetime',
        width: 180,
        render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '创建时间',
        dataIndex: 'createtime',
        key: 'createtime',
        width: 180,
        render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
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
        fixed: 'right',
        width: 100,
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
    ],
    []
  );

  const onPageChange = (pageNo: number, pageSize: number) => {
    dispatch(readProductAction({ pageNo, pageSize }));
  };

  const searchOptions: TableSearchOptionsItemTypedef[] = [
    {
      type: TableSearchFormItemTypeEnum.INPUT,
      name: 'name',
      label: '产品名称',
      placeholder: '输入产品名称查询',
    },
  ];

  return (
    <Content style={{ padding: '24px' }}>
      <TableSearch
        options={searchOptions}
        onFinish={onSearch}
        loading={loading}
        ininitialValues={searchParams}
        extraBtns={[
          <Button key={1} color="cyan" variant="solid" icon={<PlusOutlined />} loading={loading} onClick={onCreate}>
            添加
          </Button>,
        ]}
      />
      <Content className="table-content">
        <Table<ProductItemDataTypedef>
          columns={tableColumns}
          dataSource={tableData}
          rowKey={'_id'}
          loading={loading}
          size="middle"
          scroll={{ x: 2000 }}
          pagination={{
            total: tableDataTotalSize,
            showSizeChanger: true,
            showQuickJumper: true,
            pageSize: pageSize,
            current: pageNo,
            onChange: onPageChange,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Content>
      <ModifyProduct ref={modifyProductCategoriesRef} />
    </Content>
  );
};
export default Product;
