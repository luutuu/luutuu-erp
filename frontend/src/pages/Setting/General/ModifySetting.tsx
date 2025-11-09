import {
  createSettingItem,
  SettingCategoryItemTypedef,
  SettingItemTypedef,
  SettingValueLabelMap,
  SettingValueTypeEnum,
  updateSettingItem,
} from '@/apis/setting/general';
import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { selectGeneral } from '@/redux/setting';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Form, Select, Switch } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

export interface ModifySettingProps {
  onFinish?: () => void;
  categoryId: string;
}
export interface ModifySettingProvideMembers {
  open: (editForm?: SettingItemTypedef) => void;
  close: () => void;
}

export const ModifySetting = forwardRef(({ onFinish, categoryId }: ModifySettingProps, ref) => {
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [updateItem, setUpdateItem] = useState<SettingItemTypedef | null>();
  const { dataCategory } = useAppSelector(selectGeneral);
  const [form] = useForm();
  const onCancel = () => {
    setVisible(false);
    setUpdateItem(null);
    form.resetFields();
  };
  const onSubmit = async () => {
    setLoading(true);
    try {
      const formValues = await form.validateFields();
      const params = {
        ...formValues,
        type: +formValues.type,
        categoryId: formValues.formValues === 'all' ? undefined : formValues.categoryId,
      };
      if (isUpdate) {
        await updateSettingItem({
          ...params,
          _id: updateItem?._id,
        });
      } else {
        await createSettingItem(params);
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
  const open = (editForm?: SettingItemTypedef) => {
    setIsUpdate(!!editForm);
    setUpdateItem(editForm || null);
    setVisible(true);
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
        key: updateItem.key,
        type: updateItem.type.toString(),
        desc: updateItem.desc,
        enable: updateItem.enable,
        categoryId: updateItem.categoryId || 'all',
      });
    } else {
      form.setFieldsValue({
        categoryId: categoryId,
      });
    }
  }, [updateItem, categoryId]);

  const formItems: FormItemTypedef[] = [
    {
      name: 'categoryId',
      label: '所属分类',
      type: 'custom',
      placeholder: '请选择分类',
      rules: [{ required: true, message: '请选择分类' }],
      initialValue: 'all',
      customRender: () => {
        return (
          <Select
            placeholder="请选择分类"
            options={dataCategory.map((item) => ({
              label: item.name,
              value: item._id,
              key: item._id,
            }))}
          />
        );
      },
    },
    {
      name: 'name',
      label: '名称',
      type: 'text',
      placeholder: '请输入名称',
      rules: [{ required: true, message: '请输入名称' }],
    },
    {
      name: 'key',
      label: 'key',
      type: 'text',
      placeholder: '请输入key',
      rules: [{ required: true, message: '请输入key' }],
    },
    {
      name: 'type',
      label: '字段类型',
      type: 'custom',
      placeholder: '请输入字段类型',
      rules: [{ required: true, message: '请输入字段类型' }],
      initialValue: SettingValueTypeEnum.STRING.toString(),
      customRender: () => {
        return (
          <Select placeholder="请选择字段类型">
            {Object.keys(SettingValueLabelMap).map((item) => (
              <Select.Option value={item} key={item}>
                {SettingValueLabelMap[item as unknown as keyof typeof SettingValueLabelMap]}
              </Select.Option>
            ))}
          </Select>
        );
      },
    },
    {
      name: 'value',
      label: 'value',
      type: 'textarea',
      placeholder: '请输入value',
      rules: [{ required: true, message: '请输入value' }],
      fieldProps: {
        style: { height: 100 },
      },
    },
    {
      name: 'desc',
      label: '备注',
      type: 'text',
      placeholder: '请输入备注',
      rules: [{ required: true, message: '请输入备注' }],
    },
    {
      name: 'enable',
      label: '是否启用',
      type: 'custom',
      initialValue: true,
      rules: [{ required: true }],
      customRender: () => {
        return <Switch />;
      },
    },
  ];

  return (
    <Drawer
      title={isUpdate ? '修改设置' : '添加设置'}
      placement="right"
      onCancel={onCancel}
      width={500}
      onOk={onSubmit}
      loading={loading}
      open={visible}
    >
      <Form form={form} layout="vertical">
        <FormItems items={formItems} />
      </Form>
    </Drawer>
  );
});
