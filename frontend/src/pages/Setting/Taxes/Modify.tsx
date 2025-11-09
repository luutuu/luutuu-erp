import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Form, InputNumber, Select, Switch } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { ModifyProps, ModifyProvideMembers, pageStoreOptions, TableDataItemTypedef } from '.';

export const Modify = forwardRef<ModifyProvideMembers, ModifyProps>(({}: ModifyProps, ref) => {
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
        value: updateItem.value,
        desc: updateItem.desc,
        isDefault: updateItem.isDefault,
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
      name: 'value',
      label: '税率',
      type: 'number',
      placeholder: '请输入税率',
      rules: [{ required: true, message: '请输入税率' }],
      fieldProps: {
        suffix: '%',
      },
      // customRender: () => <InputNumber style={{ width: '100%' }} suffix="%" />,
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
      name: 'isDefault',
      label: '是否默认',
      type: 'switch',
    },
    {
      name: 'enable',
      label: '是否启用',
      type: 'switch',
      initialValue: true,
    },
  ];
  return (
    <Drawer
      title={isUpdate ? '编辑税率' : '添加税率'}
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
      </Form>
    </Drawer>
  );
});
