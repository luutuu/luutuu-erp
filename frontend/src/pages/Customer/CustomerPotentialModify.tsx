import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Form, Select, Switch } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { ModifyProps, ModifyProvideMembers, pageStoreOptions, TableDataItemTypedef } from './customer.potential';
import { CustomerContractTypeObject, CustomerTypeObject } from '@/apis/customer';
import { UserSelect } from '@/components/UserSelect/select';
import { CategoriesSelect } from '@/components/ProductCategoriesSelect/select';
import { categoryBelongTo } from '@/redux/customer/category.slice';

export const ModifyCustomer = forwardRef<ModifyProvideMembers, ModifyProps>(({}: ModifyProps, ref) => {
  const [visible, setVisible] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [updateItem, setUpdateItem] = useState<TableDataItemTypedef | null>();
  const dispatch = useAppDispatch();
  const { modifyLoading: loading } = useAppSelector(pageStoreOptions.selector);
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

  const open = (target?: TableDataItemTypedef) => {
    setIsUpdate(!!target);
    setUpdateItem(target || null);
    setVisible(true);
  };

  const onSubmit = async () => {
    const formValues = await form.validateFields();
    const params = {
      ...formValues,
      color: typeof formValues.color === 'object' ? formValues.color.toHexString() : formValues.color,
      manager: typeof formValues.manager === 'object' ? formValues.manager?.[0] : formValues.manager,
    };
    if (isUpdate && updateItem?._id) {
      await dispatch(
        pageStoreOptions.updateAction({
          ...params,
          _id: updateItem?._id,
        })
      );
    } else {
      await dispatch(pageStoreOptions.addAction(params));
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
        type: updateItem.type.toString(),
        contactType: updateItem.contactType.toString(),
        contact: updateItem.contact,
        enable: updateItem.enable,
        desc: updateItem.desc,
        manager: [updateItem.manager],
        tags: updateItem.tags.map((item) => item._id),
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
      name: 'type',
      label: '客户类型',
      type: 'custom',
      rules: [{ required: true, message: '请选择客户类型' }],
      customRender() {
        return (
          <Select
            placeholder="请选择客户类型"
            options={Object.keys(CustomerTypeObject).map((item) => ({
              label: CustomerTypeObject[item as unknown as keyof typeof CustomerTypeObject],
              value: item,
            }))}
          />
        );
      },
    },
    {
      name: 'tags',
      label: '客户标签',
      type: 'custom',
      customRender: () => (
        <CategoriesSelect
          multiple
          belongTo={categoryBelongTo}
          options={
            updateItem
              ? updateItem.tags.map((item) => ({ label: item.name, value: item._id, color: item.color }))
              : undefined
          }
        />
      ),
      rules: [{ required: true, message: '请选择客户标签' }],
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
      name: 'contactType',
      label: '联系类型',
      type: 'custom',
      rules: [{ required: true, message: '请选择联系类型' }],
      customRender() {
        return (
          <Select
            placeholder="请选择联系类型"
            options={Object.keys(CustomerContractTypeObject).map((item) => ({
              label: CustomerContractTypeObject[item as unknown as keyof typeof CustomerContractTypeObject],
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
      title={isUpdate ? '编辑客户' : '添加客户'}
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
