import { forwardRef, Key, useImperativeHandle, useMemo, useState } from 'react';
import {
  Drawer,
  Form,
  Input,
  Button,
  Space,
  TreeSelect,
  TreeSelectProps,
  InputNumber,
  Switch,
  Select,
  Tree,
  TreeDataNode,
  TreeProps,
} from 'antd';
import { selectMenus } from '@/redux/setting';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { addRole, RoleListItemTypedef, updateRole } from '@/apis/setting/role';
import { MenuListDataType } from '@/redux/setting/menu.slice';
import { selectAuth } from '@/redux/auth';

interface ModifyRoleProps {
  onChange?: () => void;
}

export type OpenType = 'add' | 'update';
export type ModifyRoleRefProvideMembers = {
  openUpdate: (record: RoleListItemTypedef) => void;
  openCreate: () => void;
  close: () => void;
};

const Modify = forwardRef<ModifyRoleRefProvideMembers, ModifyRoleProps>(({ onChange }, ref) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);
  const [openType, setOpenType] = useState<OpenType>();
  const [loading, setLoading] = useState<boolean>(false);
  const [checkedKeys, setCheckedKeys] = useState<Key[]>([]); // Tree组件使用
  const [checkedResultKeys, setCheckedResultKeys] = useState<Key[]>([]); // 最终权限，去除已选父节点的子节点

  const {
    login: { user },
  } = useAppSelector(selectAuth);
  const { readUserMenuData } = useAppSelector(selectMenus);

  const treeData = useMemo(() => {
    function recursioncalculateData(data: MenuListDataType[], pid: string): TreeDataNode[] {
      if (!data) return [];
      return data
        .filter((item) => item.pid === pid)
        .map((item) => {
          const children = recursioncalculateData(data, item._id);
          return {
            pid: item.pid,
            key: item._id,
            title: item.name,
            value: item._id,
            children: children && children.length ? children : [],
          };
        });
    }
    return [
      {
        key: '0',
        title: '根节点',
        value: '0',
        children: recursioncalculateData(readUserMenuData, '0'),
      },
    ];
  }, [readUserMenuData, openType, user]);

  const openUpdate = (record: RoleListItemTypedef) => {
    form.setFieldsValue({
      _id: record._id,
      name: record.name,
      desc: record.desc,
      enable: record.enable,
    });
    setCheckedKeys(record.permission);
    setOpenType('update');
    setVisible(true);
  };

  const openCreate = () => {
    setOpenType('add');
    setVisible(true);
  };

  const close = () => {
    form.resetFields();
    setCheckedKeys([]);
    setCheckedResultKeys([]);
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
    setLoading(true);
    try {
      const params = {
        ...fields,
        permission: checkedResultKeys,
      };
      if (openType === 'add') {
        await addRole(params);
      } else {
        await updateRole(params);
      }
      if (onChange) {
        onChange();
      }
      close();
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const onChecked: TreeProps['onCheck'] = (checkedKeysValue, { checkedNodes }) => {
    const checkedResultKeys: string[] = [];
    checkedNodes.forEach((item) => {
      if ('pid' in item && item.pid && typeof item.pid === 'string') {
        if ((checkedKeysValue as Key[]).includes(item.pid)) {
          // 父节点存在于list中，说明父节点已被选中，子节点不用存
        } else {
          // 父节点不存在于list中，说明父节点未被选中，子节点需要存
          checkedResultKeys.push(item.key.toString());
        }
      } else {
        checkedResultKeys.push(item.key.toString());
      }
    });
    setCheckedResultKeys(checkedResultKeys);
    setCheckedKeys(checkedKeysValue as Key[]);
  };

  return (
    <Drawer
      title={openType === 'add' ? '新增' : '修改'}
      width={600}
      open={visible}
      onClose={close}
      footer={
        <Space style={{ padding: '12px 0' }}>
          <Button type="primary" loading={loading} onClick={onSave}>
            保存
          </Button>
          <Button onClick={close} loading={loading}>
            取消
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item name="name" label="角色名称" rules={[{ required: true, message: '请输入角色名称' }]}>
          <Input placeholder="请输入角色名称" />
        </Form.Item>
        <Form.Item label="角色权限" rules={[{ required: true, message: '请选择角色权限' }]}>
          <Tree
            checkable
            onCheck={onChecked}
            checkedKeys={checkedKeys}
            treeData={treeData}
            defaultExpandedKeys={['0']}
          />
        </Form.Item>
        <Form.Item name="desc" label="备注" rules={[{ required: true, message: '请输入备注' }]}>
          <Input placeholder="请输入备注" />
        </Form.Item>
        <Form.Item
          name="enable"
          label="是否启用"
          rules={[{ required: true }]}
          initialValue={true}
          extra={'禁用后角色下的所有人将无法通过此角色登入系统。'}
        >
          <Switch />
        </Form.Item>
        <Form.Item name="_id" hidden={true}>
          <Input hidden={true} />
        </Form.Item>
      </Form>
    </Drawer>
  );
});

export default Modify;
