import { Flex, Form, Switch, TableColumnsType, Tag, TreeSelect, Typography } from 'antd';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems.tsx';
import RoleTable, { RoleTableProvideMembers } from '@/pages/Setting/Role/RoleTable.tsx';
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { useAppSelector } from '@/redux/store.ts';
import { selectOrganization } from '@/redux/setting';
import { queryRoleByIds, RoleListItemTypedef } from '@/apis/setting/role.ts';
import { selectLogin } from '@/redux/auth';
import { OrganizationResponseData } from '@/apis/setting/org.ts';

export type FormValuesTypedef = {
  orgId: string;
  name: string;
  phone: string;
  roles: string[];
  enable: boolean;
  _id?: string;
};

export interface UserFormPropsTypedef {
  initialValues: Partial<FormValuesTypedef>;
  open: boolean;
}

export interface UserFormRefProvideMembers {
  validateFields: () => Promise<FormValuesTypedef>;
}

export const UserForm = forwardRef<UserFormRefProvideMembers, UserFormPropsTypedef>(
  ({ initialValues, open: openFlag }, ref) => {
    const { data: treeData } = useAppSelector(selectOrganization);
    const [selectedRows, setSelectedRows] = useState<RoleListItemTypedef[]>([]);
    const roleTableRef = useRef<RoleTableProvideMembers>(null);
    const [form] = Form.useForm<FormValuesTypedef>();
    const { user: loginUser } = useAppSelector(selectLogin);

    const onRoleSelect = (selectedRowKeys: React.Key[], selectedRows: RoleListItemTypedef[]) => {
      setSelectedRows(selectedRows);
    };

    const onDeleteRole = (target: RoleListItemTypedef) => {
      selectedRows.splice(
        selectedRows.findIndex((item) => item._id === target._id),
        1
      );
      roleTableRef.current?.unSelectRowKey(target._id);
      setSelectedRows([...selectedRows]);
    };

    useImperativeHandle(ref, () => ({
      validateFields: async () => {
        const values = await form.validateFields();
        values.roles = selectedRows.map((item) => item._id);
        return values;
      },
    }));

    const preloadRoles = async () => {
      if (initialValues && initialValues.roles && initialValues.roles.length) {
        const { data } = await queryRoleByIds({ ids: initialValues.roles.join(',') });
        if (data && data.length) {
          setSelectedRows(data);
          roleTableRef.current?.setSelectedRows(data);
        }
      }
    };

    useEffect(() => {
      if (openFlag) {
        form.setFieldsValue(initialValues);
        if (initialValues.roles) {
          preloadRoles();
        }
      } else {
        form.resetFields();
        setSelectedRows([]);
        roleTableRef.current?.setSelectedRows([]);
      }
    }, [openFlag, initialValues]);

    const computedTreeData = useMemo(() => {
      const recursionCalculateTreeData = (treeData: OrganizationResponseData[]): OrganizationResponseData[] => {
        return treeData.map((item) => {
          const disabled = item._id === initialValues._id;
          return {
            ...item,
            disabled,
            children: disabled ? [] : item.children ? recursionCalculateTreeData(item.children) : [],
          };
        });
      };
      return recursionCalculateTreeData(treeData);
    }, [treeData, initialValues]);

    const formItems: FormItemTypedef[] = [
      {
        name: 'name',
        label: '用户名称',
        type: 'text',
        placeholder: '请输入用户名称',
        rules: [{ required: true, message: '请输入用户名称' }],
      },
      {
        name: 'phone',
        label: '用户手机号',
        type: 'text',
        placeholder: '请输入用户手机号',
        rules: [
          { required: true, message: '请输入用户手机号' },
          {
            pattern: /^1[3456789]\d{9}$/,
            message: '请输入正确的手机号',
          },
        ],
      },
    ];

    const tableColumns: TableColumnsType<RoleListItemTypedef> = [
      {
        title: '角色名称',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: '备注',
        dataIndex: 'desc',
        key: 'desc',
      },
    ];

    return (
      <Form layout="vertical" form={form}>
        <FormItems items={formItems} />
        <Form.Item name="orgId" label="所在组织" rules={[{ required: true, message: '请选择所在组织' }]}>
          <TreeSelect
            showSearch
            style={{ width: '100%' }}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            placeholder="请选择所在组织"
            allowClear
            filterTreeNode={true}
            treeDefaultExpandedKeys={[computedTreeData[0]._id]}
            treeNodeFilterProp={'label'}
            fieldNames={{ label: 'name', value: '_id', children: 'children' }}
            treeData={computedTreeData}
            treeLine={true}
          />
        </Form.Item>
        <Form.Item
          name="enable"
          label="是否启用"
          rules={[{ required: true, message: '请输入排序' }]}
          initialValue={true}
          extra={'禁用后该用户将无法登入系统。'}
        >
          <Switch />
        </Form.Item>
        <Form.Item label="选择角色" extra={'用户登录后可获取当前组织的角色和当前人员的角色'}>
          <Flex wrap gap="small" className={'tag-area'}>
            {selectedRows.length ? (
              selectedRows.map((item) => (
                <Tag bordered={false} color="processing" closable onClose={() => onDeleteRole(item)}>
                  {item.name}
                </Tag>
              ))
            ) : (
              <Typography.Text style={{ width: '100%', textAlign: 'center' }} type="secondary">
                请选择角色
              </Typography.Text>
            )}
          </Flex>
          <RoleTable ref={roleTableRef} isSelect={true} columns={tableColumns} onSelect={onRoleSelect} />
        </Form.Item>
      </Form>
    );
  }
);
