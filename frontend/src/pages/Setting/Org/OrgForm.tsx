import {
  Flex,
  Form,
  TableColumnsType,
  Tag,
  TreeSelect,
  Typography,
} from "antd";
import FormItems, { FormItemTypedef } from "@/components/Form/FormItems.tsx";
import RoleTable, {
  RoleTableProvideMembers,
} from "@/pages/Setting/Role/RoleTable.tsx";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAppSelector } from "@/redux/store.ts";
import { selectOrganization } from "@/redux/setting";
import { queryRoleByIds, RoleListItemTypedef } from "@/apis/setting/role.ts";
import { selectLogin } from "@/redux/auth";
import { OrganizationResponseData } from "@/apis/setting/org.ts";

export type FormValuesTypedef = {
  pid: string;
  name: string;
  roles: string[];
  _id?: string;
}

export interface OrgFormPropsTypedef {
  initialValues: Partial<FormValuesTypedef>;
  open: boolean;
}

export interface OrgFormRefProvideMembers {
  validateFields: () => Promise<FormValuesTypedef>;
}

export const OrgForm = forwardRef<OrgFormRefProvideMembers, OrgFormPropsTypedef>(({
  initialValues,
  open: openFlag,
}, ref) => {
  const { data: treeData } = useAppSelector(selectOrganization);
  const [selectedRows, setSelectedRows] = useState<RoleListItemTypedef[]>([]);
  const roleTableRef = useRef<RoleTableProvideMembers>(null);
  const [form] = Form.useForm<FormValuesTypedef>();
  const { user: loginUser } = useAppSelector(selectLogin);

  const onRoleSelect = (selectedRowKeys: React.Key[], selectedRows: RoleListItemTypedef[]) => {
    setSelectedRows(selectedRows);
  };

  const onDeleteRole = (target: RoleListItemTypedef) => {
    selectedRows.splice(selectedRows.findIndex(item => item._id === target._id), 1);
    roleTableRef.current?.unSelectRowKey(target._id);
    setSelectedRows([...selectedRows]);
  };

  useImperativeHandle(ref, () => ({
    validateFields: async () => {
      const values = await form.validateFields();
      values.roles = selectedRows.map(item => item._id);
      return values;
    },
  }));

  const preloadRoles = async () => {
    if (initialValues && initialValues.roles && initialValues.roles.length) {
      const { data } = await queryRoleByIds({ ids: initialValues.roles.join(",") });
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
      return treeData.map(item => {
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
      name: "name",
      label: "组织名称",
      type: "text",
      placeholder: "请输入组织名称",
      rules: [{ required: true, message: "请输入组织名称" }],
    },
  ];

  const tableColumns: TableColumnsType<RoleListItemTypedef> = [
    {
      title: "角色名称",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "备注",
      dataIndex: "desc",
      key: "desc",
    },
  ];

  return (
    <Form layout="vertical" form={ form }>
      <FormItems items={ formItems } />
      <Form.Item
        name="pid"
        label="父级菜单"
        hidden={ initialValues.pid === loginUser?.tenantId }
        rules={ [{ required: true, message: "请选择父节点" }] }
      >
        <TreeSelect
          showSearch
          style={ { width: "100%" } }
          dropdownStyle={ { maxHeight: 400, overflow: "auto" } }
          placeholder="请选择父节点"
          allowClear
          filterTreeNode={ true }
          treeDefaultExpandedKeys={ ["0"] }
          treeNodeFilterProp={ "label" }
          fieldNames={ { label: "name", value: "_id", children: "children" } }
          treeData={ computedTreeData }
          treeLine={ true }
        />
      </Form.Item>
      <Form.Item label="选择角色（默认继承父级权限，可以为空）">
        <Flex wrap gap="small" className={ "tag-area" }>
          {
            selectedRows.length ?
              selectedRows.map(item => (
                <Tag bordered={ false } color="processing" closable
                     onClose={ () => onDeleteRole(item) }>
                  { item.name }
                </Tag>
              )) :
              <Typography.Text style={ { width: "100%", textAlign: "center" } }
                               type="secondary">请选择角色</Typography.Text>
          }
        </Flex>
        <RoleTable ref={ roleTableRef } isSelect={ true }
                   columns={ tableColumns } onSelect={ onRoleSelect } />
      </Form.Item>
    </Form>
  );
});
