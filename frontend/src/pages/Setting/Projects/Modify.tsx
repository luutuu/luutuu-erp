import { OrganizationResponseData } from '@/apis/setting/org';
import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { selectLogin } from '@/redux/auth';
import { selectGeneral, selectOrganization } from '@/redux/setting';
import { readOrgAction } from '@/redux/setting/org.actions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Flex, Form, message, Radio, Select, Switch, TableColumnsType, Tag, Tree, TreeSelect, Typography } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { UserTable, UserTableRefProvideMembers } from '../Org/UserTable';
import { queryUserByIds, UserItemTypedef } from '@/apis/setting/user';
import './index.css';
import { createProject, PermissionType, ProjectItemTypedef, updateProject } from '@/apis/setting/projects';

export interface ModifyProjectProps {
  onFinish?: () => void;
}
export interface ModifyProjectProvideMembers {
  open: (editForm?: ProjectItemTypedef) => void;
  close: () => void;
}

export const ModifyProject = forwardRef(({ onFinish }: ModifyProjectProps, ref) => {
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [updateItem, setUpdateItem] = useState<ProjectItemTypedef | null>();
  const { data: treeData } = useAppSelector(selectOrganization);
  const { user: loginUser } = useAppSelector(selectLogin);
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<UserItemTypedef[]>([]);
  const [messageApi, contextHolder] = message.useMessage();
  const dispatch = useAppDispatch();
  const [form] = useForm();
  const userTableRef = useRef<UserTableRefProvideMembers>(null);

  const onCancel = () => {
    setVisible(false);
    setUpdateItem(null);
    setSelectedRows([]);
    form.resetFields();
    userTableRef.current?.setSelectedRows([]);
  };
  const onSubmit = async () => {
    setLoading(true);
    try {
      const formValues = await form.validateFields();
      const orgPermissions = (formValues.orgIds || []).map((item: string) => ({
        type: 'org',
        orgId: item,
      }));
      const userPermissions = (selectedRows || []).map((item: UserItemTypedef) => ({
        type: 'user',
        userId: item._id,
      }));
      if (!orgPermissions.length && !userPermissions.length) {
        messageApi.open({
          type: 'error',
          content: '当前项目还未选择权限范围',
        });
        return;
      }
      const params = {
        index: +formValues.index,
        name: formValues.name,
        enable: formValues.enable,
        permissions: [...orgPermissions, ...userPermissions],
      };
      if (isUpdate && updateItem?._id) {
        await updateProject({
          ...params,
          _id: updateItem?._id,
        });
      } else {
        await createProject(params);
      }
      if (onFinish) {
        onFinish();
      }
      onCancel();
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };
  const open = (target?: ProjectItemTypedef) => {
    setIsUpdate(!!target);
    setUpdateItem(target || null);
    setVisible(true);
  };

  useImperativeHandle(ref, () => ({
    open,
    close: onCancel,
  }));

  const refreshTree = async () => {
    if (loginUser) {
      return dispatch(readOrgAction(loginUser.tenantId));
    }
  };

  useEffect(() => {
    if (!treeData.length) {
      refreshTree();
    }
  }, [loginUser, treeData]);

  useEffect(() => {
    if (treeData && treeData.length && !expandedKeys.length) {
      setExpandedKeys([treeData[0]._id]);
    }
  }, [treeData]);

  const preloadUsers = async (users: string[]) => {
    const { data } = await queryUserByIds(users.join(','));
    if (data && data.length) {
      setSelectedRows(data);
      userTableRef.current?.setSelectedRows(data);
    }
  };

  useEffect(() => {
    if (updateItem) {
      form.setFieldsValue({
        name: updateItem.name,
        index: updateItem.index,
        enable: updateItem.enable,
        orgIds: updateItem.permissions.filter((item) => item.type === PermissionType.ORG).map((item) => item.orgId),
      });
      const permissionsUsers = updateItem.permissions
        .filter((item) => item.type === PermissionType.USER)
        .map((item) => item.userId);
      if (permissionsUsers.length) {
        preloadUsers(permissionsUsers);
      }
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
      name: 'index',
      label: '排序',
      type: 'number',
      placeholder: '请输入排序',
      rules: [{ required: true, message: '请输入排序' }],
    },
  ];

  const computedTreeData = useMemo(() => {
    const recursionCalculateTreeData = (treeData: OrganizationResponseData[]): OrganizationResponseData[] => {
      return treeData.map((item) => {
        return {
          ...item,
          children: item.children ? recursionCalculateTreeData(item.children) : [],
        };
      });
    };
    return recursionCalculateTreeData(treeData);
  }, [treeData]);

  const userTableColumns: TableColumnsType<UserItemTypedef> = [
    {
      title: '用户名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
  ];

  const onUserSelect = (selectedRowKeys: React.Key[], selectedRows: UserItemTypedef[]) => {
    setSelectedRows(selectedRows);
  };

  const onDeleteUser = (target: UserItemTypedef) => {
    selectedRows.splice(
      selectedRows.findIndex((item) => item._id === target._id),
      1
    );
    userTableRef.current?.unSelectRowKey(target._id);
    setSelectedRows([...selectedRows]);
  };

  return (
    <Drawer
      title={isUpdate ? '修改分类' : '添加分类'}
      placement="right"
      onCancel={onCancel}
      width={500}
      onOk={onSubmit}
      loading={loading}
      open={visible}
    >
      <Form form={form} layout="vertical">
        <FormItems items={formItems} />
        <Form.Item name="enable" label="是否启用" rules={[{ required: true }]} initialValue={true}>
          <Switch />
        </Form.Item>
        <Form.Item name="orgIds" label="可见组织">
          <TreeSelect
            showSearch
            allowClear
            multiple
            treeLine={true}
            style={{ width: '100%' }}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            placeholder="请选择所在组织"
            filterTreeNode={true}
            treeNodeFilterProp={'label'}
            fieldNames={{ label: 'name', value: '_id', children: 'children' }}
            treeData={computedTreeData}
            treeExpandedKeys={expandedKeys}
            onTreeExpand={(expandedKeys) => setExpandedKeys(expandedKeys as string[])}
          />
        </Form.Item>
        <Form.Item label="可见人员">
          <Flex wrap gap="small" className={'tag-area'}>
            {selectedRows.length ? (
              selectedRows.map((item) => (
                <Tag bordered={false} color="processing" closable onClose={() => onDeleteUser(item)}>
                  {item.name}
                </Tag>
              ))
            ) : (
              <Typography.Text style={{ width: '100%', textAlign: 'center' }} type="secondary">
                请选择用户
              </Typography.Text>
            )}
          </Flex>
          <UserTable ref={userTableRef} isSelect={true} columns={userTableColumns} onSelect={onUserSelect} />
        </Form.Item>
      </Form>
    </Drawer>
  );
});
