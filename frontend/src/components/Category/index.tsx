import TableSearch, { TableSearchFormItemTypeEnum, TableSearchOptionsItemTypedef } from '@/components/TableSearch';
import {
  Button,
  Col,
  ColorPicker,
  ColorPickerProps,
  Divider,
  Form,
  Popconfirm,
  Row,
  Switch,
  Table,
  TableColumnsType,
} from 'antd';
import { Content } from 'antd/es/layout/layout';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { PlusOutlined } from '@ant-design/icons';
import { AppDispatch, AppGetState, useAppDispatch, useAppSelector } from '@/redux/store';
import {
  AddCategoryParamsTypedef,
  CategoryListItemDataType,
  DeleteCategoryParamsTypedef,
  ListCategoryParamsTypedef,
  UpdateCategoryParamsTypedef,
} from '@/apis/category';
import { presetPalettes, blue, red, green, cyan } from '@ant-design/colors';
import { useForm } from 'antd/es/form/Form';
import FormItems, { FormItemTypedef } from '../Form/FormItems';
import Drawer from '../Drawer';

const searchOptions: TableSearchOptionsItemTypedef[] = [
  {
    type: TableSearchFormItemTypeEnum.INPUT,
    name: 'name',
    label: '分类名称',
    placeholder: '输入分类名称查询',
  },
];

export interface ModifyProductCategoriesProps {}
export interface ModifyProductCategoriesProvideMembers {
  open: (editForm?: CategoryListItemDataType) => void;
  close: () => void;
}
type Presets = Required<ColorPickerProps>['presets'][number];
function genPresets(presets = presetPalettes) {
  return Object.entries(presets).map<Presets>(([label, colors]) => ({ label, colors, key: label }));
}
const colorPickPresets = genPresets({
  blue,
  red,
  green,
  cyan,
});

const customPanelRender: ColorPickerProps['panelRender'] = (_, { components: { Picker, Presets } }) => (
  <Row justify="space-between" wrap={false}>
    <Col span={12}>
      <Presets />
    </Col>
    <Divider type="vertical" style={{ height: 'auto' }} />
    <Col flex="auto">
      <Picker />
    </Col>
  </Row>
);

export interface CategoryPageParams<T extends StoreCommonTypedef.DefaultTablePageData> {
  selector: (...args: any) => T;
  readCategoryAction(
    pagination?: PaginationConvention.PaginationParams,
    searchParams?: ListCategoryParamsTypedef
  ): (
    dispatch: AppDispatch,
    getState: AppGetState
  ) => Promise<PaginationConvention.DataTypeDef<CategoryListItemDataType[]>>;
  addCategoryAction(
    params: AddCategoryParamsTypedef
  ): (dispatch: AppDispatch, getState: AppGetState) => Promise<CategoryListItemDataType | undefined>;
  deleteCategoryAction(
    params: DeleteCategoryParamsTypedef
  ): (dispatch: AppDispatch, getState: AppGetState) => Promise<CategoryListItemDataType | undefined>;
  updateCategoryAction(
    params: UpdateCategoryParamsTypedef
  ): (dispatch: AppDispatch, getState: AppGetState) => Promise<CategoryListItemDataType | undefined>;
}

export const createCategoryPageComponent: <
  T extends StoreCommonTypedef.DefaultTablePageData<any, any> = StoreCommonTypedef.DefaultTablePageData<any, any>,
>(
  params: CategoryPageParams<T>
) => React.FC = ({ selector, readCategoryAction, addCategoryAction, deleteCategoryAction, updateCategoryAction }) => {
  const ModifyProductCategories = forwardRef(({}: ModifyProductCategoriesProps, ref) => {
    const [visible, setVisible] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [updateItem, setUpdateItem] = useState<CategoryListItemDataType | null>();
    const dispatch = useAppDispatch();
    const { modifyLoading: loading } = useAppSelector(selector);
    const [form] = useForm();

    const onCancel = () => {
      setVisible(false);
    };

    const afterOpenChange = (open?: boolean) => {
      if (!open) {
        setUpdateItem(null);
        form.resetFields();
      }
    };

    const open = (target?: CategoryListItemDataType) => {
      setIsUpdate(!!target);
      setUpdateItem(target || null);
      setVisible(true);
    };

    const onSubmit = async () => {
      const formValues = await form.validateFields();
      const params: AddCategoryParamsTypedef = {
        ...formValues,
        color: typeof formValues.color === 'object' ? formValues.color.toHexString() : formValues.color,
        manager: formValues.manager?.[0],
      };
      if (isUpdate && updateItem?._id) {
        await dispatch(
          updateCategoryAction({
            ...params,
            _id: updateItem?._id,
          })
        );
      } else {
        await dispatch(addCategoryAction(params));
      }
      onCancel();
    };

    useImperativeHandle(ref, () => ({
      open,
      close: onCancel,
    }));

    useEffect(() => {
      if (updateItem) {
        form.setFieldsValue({
          name: updateItem.name,
          enable: updateItem.enable,
          desc: updateItem.desc,
          color: updateItem.color,
        });
      } else {
        form.setFieldsValue({});
      }
    }, [updateItem]);
    const formItems: FormItemTypedef[] = [
      {
        name: 'name',
        label: '名称',
        type: 'text',
        placeholder: '请输入名称',
        rules: [{ required: true, message: '请输入名称' }],
      },
      {
        name: 'desc',
        label: '备注',
        type: 'textarea',
        placeholder: '请输入备注',
        fieldProps: {
          style: { height: 100 },
        },
        rules: [{ required: true, message: '请输入备注' }],
      },
      {
        name: 'color',
        label: '颜色',
        type: 'custom',
        initialValue: '#1777ff',
        customRender: () => (
          <ColorPicker
            styles={{ popupOverlayInner: { width: 480 } }}
            presets={colorPickPresets}
            panelRender={customPanelRender}
          />
        ),
      },
    ];
    return (
      <Drawer
        title={isUpdate ? '修改分类' : '添加分类'}
        placement="right"
        onCancel={onCancel}
        width={500}
        onOk={onSubmit}
        loading={loading}
        open={visible}
        afterOpenChange={afterOpenChange}
      >
        <Form form={form} layout="vertical">
          <FormItems items={formItems} />
          <Form.Item name="enable" label="是否启用" rules={[{ required: true }]} initialValue={true}>
            <Switch />
          </Form.Item>
        </Form>
      </Drawer>
    );
  });

  const CategoryTableComponent = () => {
    const dispatch = useAppDispatch();
    const modifyProductCategoriesRef = useRef<ModifyProductCategoriesProvideMembers>(null);
    const { loading, tableDataTotalSize, pageNo, pageSize, tableData } = useAppSelector(selector);

    const onSearch = async (params: any) => {
      await dispatch(readCategoryAction(undefined, params));
    };

    const refreshTable = async () => {
      await dispatch(readCategoryAction());
    };

    const onPageChange = (pageNo: number, pageSize: number) => {
      dispatch(readCategoryAction({ pageNo, pageSize }));
    };

    const onRemove = async (record: CategoryListItemDataType) => {
      dispatch(deleteCategoryAction({ _id: record._id }));
    };

    useEffect(() => {
      refreshTable();
    }, []);

    const onCreate = () => {
      modifyProductCategoriesRef.current?.open();
    };

    const onUpdate = (record: CategoryListItemDataType) => {
      modifyProductCategoriesRef.current?.open(record);
    };

    const tableColumns: TableColumnsType<CategoryListItemDataType> = [
      {
        title: '分类名称',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: '备注',
        dataIndex: 'desc',
        key: 'desc',
      },
      {
        title: '颜色',
        dataIndex: 'color',
        key: 'color',
        render(value, record, index) {
          return <div style={{ backgroundColor: value, width: '26px', height: '14px', borderRadius: '4px' }}></div>;
        },
      },
      {
        title: '更新时间',
        dataIndex: 'updatetime',
        key: 'updatetime',
        render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
      },
      {
        title: '创建时间',
        dataIndex: 'createtime',
        key: 'createtime',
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

    return (
      <Content style={{ padding: '24px' }}>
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
          <Table<CategoryListItemDataType>
            columns={tableColumns}
            dataSource={tableData}
            rowKey={'_id'}
            loading={loading}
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
        <ModifyProductCategories ref={modifyProductCategoriesRef} />
      </Content>
    );
  };
  return CategoryTableComponent;
};
