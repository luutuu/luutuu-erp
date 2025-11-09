import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import {
  Drawer,
  Form,
  Input,
  Button,
  Space,
  message,
  TreeSelect,
  TreeSelectProps,
  Descriptions,
  InputNumber,
  Switch,
  Select,
} from 'antd';
import { selectMenus } from '@/redux/setting';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { createSystemMenuAction, updateSystemMenuAction } from '@/redux/setting/menu.actions';
import { TenantPlanTypeText } from '@/apis/setting/tenant';
import { MenuListDataType } from '@/redux/setting/menu.slice';

interface CreateOrUpdateMenuProps {
  onChange?: () => void;
}

export type OpenType = 'add' | 'update';
export type CreateOrUpdateMenuRefProvideMembers = {
  openUpdate: (updateItem: MenuListDataType) => void;
  openCreate: (pid: string) => void;
  close: () => void;
};

const CreateOrUpdateMenu = forwardRef<CreateOrUpdateMenuRefProvideMembers, CreateOrUpdateMenuProps>(
  ({ onChange }, ref) => {
    const [form] = Form.useForm();
    const [visible, setVisible] = useState(false);
    const [updateItem, setUpdateItem] = useState<MenuListDataType | undefined>(undefined);
    const [openType, setOpenType] = useState<OpenType>();
    const { data, createORUpdateLoading } = useAppSelector(selectMenus);
    const dispatch = useAppDispatch();

    const treeData = useMemo(() => {
      function recursioncalculateData(data: MenuListDataType[], disable: boolean = false): TreeSelectProps['treeData'] {
        return data.map((item) => {
          const isDisabled = openType === 'add' ? false : disable || item._id === updateItem?._id;
          return {
            key: item._id,
            title: item.name,
            value: item._id,
            disabled: isDisabled,
            children:
              item.children && item.children.length ? recursioncalculateData(item.children, isDisabled) : undefined,
          };
        });
      }
      return [
        {
          key: '0',
          title: '根节点',
          value: '0',
          children: recursioncalculateData(data),
        },
      ];
    }, [data, updateItem, openType]);

    const openUpdate = (updateItem: MenuListDataType) => {
      form.setFieldsValue({
        pid: updateItem.pid,
        name: updateItem.name,
        value: updateItem.value,
        index: updateItem.index,
        enable: updateItem.enable,
        planAble: updateItem.planAble,
        type: updateItem.type,
      });
      setUpdateItem(updateItem);
      setOpenType('update');
      setVisible(true);
    };
    const openCreate = (parentNodeId: string) => {
      form.setFieldValue('pid', parentNodeId);
      setOpenType('add');
      setVisible(true);
    };
    const close = () => {
      form.resetFields();
      setVisible(false);
    };

    useImperativeHandle(ref, () => ({
      openUpdate,
      openCreate,
      close,
    }));

    const onSave = async () => {
      form.submit();
    };

    const handleFinish = async (fields: any) => {
      await dispatch(
        openType === 'add'
          ? createSystemMenuAction({
              ...fields,
              index: parseInt(fields.index),
            })
          : updateSystemMenuAction({
              ...fields,
              _id: updateItem?._id,
              index: parseInt(fields.index),
            })
      );
      if (onChange) {
        onChange();
      }
      close();
    };

    return (
      <Drawer
        title={openType === 'add' ? '新增' : '修改'}
        width={400}
        open={visible}
        onClose={close}
        footer={
          <Space style={{ padding: '12px 0' }}>
            <Button type="primary" loading={createORUpdateLoading} onClick={onSave}>
              保存
            </Button>
            <Button onClick={close} loading={createORUpdateLoading}>
              取消
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Descriptions style={{ paddingBottom: 12 }}>
            <Descriptions.Item label="注意">
              <span style={{ color: 'rgba(0,0,0,0.45)' }}>
                路由的相关配置应只是在遵循系统配置规则上做对应的删减，暂不支持做自定义修改，若是创建系统配置外的菜单，默认不展示；
                <br />
                若是想创建自定义菜单或外链，则需联系管理员。
              </span>
            </Descriptions.Item>
          </Descriptions>
          <Form.Item
            name="pid"
            label="父级菜单"
            rules={[{ required: true, message: '请选择父节点' }]}
            extra="更改此选项会修改父节点的类型，节点中存在子节点，则此节点将不会响应路由跳转。"
          >
            <TreeSelect
              showSearch
              style={{ width: '100%' }}
              dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
              placeholder="请选择父节点"
              allowClear
              filterTreeNode={true}
              treeDefaultExpandedKeys={['0']}
              treeNodeFilterProp={'title'}
              treeData={treeData}
            />
          </Form.Item>
          <Form.Item name="name" label="菜单名称" rules={[{ required: true, message: '请输入菜单名称' }]}>
            <Input placeholder="请输入菜单名称" />
          </Form.Item>
          <Form.Item
            name="value"
            label="菜单值"
            rules={[{ required: true, message: '请输入菜单值' }]}
            extra="与配置项中的值要对应，路径规划应是提前配置，这里只是控制对应的值是否显示"
          >
            <Input placeholder="请输入菜单名称" />
          </Form.Item>
          <Form.Item name="index" label="排序" rules={[{ required: true, message: '请输入排序' }]}>
            <InputNumber placeholder="请输入排序" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="planAble" label="计划内启用" rules={[{ required: true, message: '请选择计划' }]}>
            <Select
              options={Object.keys(TenantPlanTypeText).map((item) => ({
                label: TenantPlanTypeText[item as unknown as keyof typeof TenantPlanTypeText],
                value: item,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="enable"
            label="是否启用"
            rules={[{ required: true, message: '请输入排序' }]}
            initialValue={true}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Drawer>
    );
  }
);

export default CreateOrUpdateMenu;
