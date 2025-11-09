import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { selectLogin } from '@/redux/auth';
import { readOrgAction } from '@/redux/setting/org.actions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Form, Select, Switch } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { UserSelect } from '@/components/UserSelect/select';
import {
  addSupplier,
  AddSupplierParamsTypedef,
  SupplierContractTypeObject,
  SupplierListItemDataType,
  updateSupplier,
} from '@/apis/supplier';

export interface ModifySupplierProps {
  onFinish?: () => void;
}
export interface ModifySupplierProvideMembers {
  open: (editForm?: SupplierListItemDataType) => void;
  close: () => void;
}

export const ModifySupplier = forwardRef(({ onFinish }: ModifySupplierProps, ref) => {
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [updateItem, setUpdateItem] = useState<SupplierListItemDataType | null>();
  const { user: loginUser } = useAppSelector(selectLogin);
  const dispatch = useAppDispatch();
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

  const open = (target?: SupplierListItemDataType) => {
    setIsUpdate(!!target);
    setUpdateItem(target || null);
    setVisible(true);
  };

  const onSubmit = async () => {
    setLoading(true);
    try {
      const formValues = await form.validateFields();
      const params: AddSupplierParamsTypedef = {
        ...formValues,
        manager: formValues.manager?.[0],
      };
      if (isUpdate && updateItem?._id) {
        await updateSupplier({
          ...params,
          _id: updateItem?._id,
        });
      } else {
        await addSupplier(params);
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

  useImperativeHandle(ref, () => ({
    open,
    close: onCancel,
  }));

  useEffect(() => {
    if (updateItem) {
      form.setFieldsValue({
        name: updateItem.name,
        enable: updateItem.enable,
        manager: [updateItem.manager],
        contactUser: updateItem.contactUser,
        contactType: updateItem.contactType.toString(),
        contact: updateItem.contact,
        desc: updateItem.desc,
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
      name: 'manager',
      label: '负责人',
      type: 'custom',
      placeholder: '请选择负责人',
      rules: [{ required: true, message: '请选择负责人' }],
      customRender() {
        return (
          <UserSelect
            multiple={false}
            options={updateItem ? [{ label: updateItem?.managerName, value: updateItem?.manager }] : undefined}
          />
        );
      },
    },
    {
      name: 'contactUser',
      label: '联系人',
      type: 'text',
      placeholder: '请输入联系人',
      rules: [{ required: true, message: '请输入联系人' }],
    },
    {
      name: 'contactType',
      label: '联系类型',
      type: 'custom',
      rules: [{ required: true, message: '请选择联系类型' }],
      customRender() {
        return (
          <Select
            placeholder="请选择联系类型"
            options={Object.keys(SupplierContractTypeObject).map((item) => ({
              label: SupplierContractTypeObject[item as unknown as keyof typeof SupplierContractTypeObject],
              value: item,
            }))}
          />
        );
      },
    },
    {
      name: 'contact',
      label: '联系方式',
      type: 'text',
      placeholder: '请输入联系方式',
      rules: [{ required: true, message: '请输入联系方式' }],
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
