import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { addCategoryAction, updateCategoryAction } from '@/redux/setting/general.actions';
import { CategoryListItemDataType } from '@/redux/setting/general.slice';
import { useAppDispatch } from '@/redux/store';
import { Form } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

export interface ModifyCategoryProps {
  onFinish?: () => void;
}
export interface ModifyCategoryProvideMembers {
  open: (editForm?: CategoryListItemDataType) => void;
  close: () => void;
}

const formItems: FormItemTypedef[] = [
  {
    name: 'name',
    label: '分类名称',
    type: 'text',
    placeholder: '请输入分类名称',
    rules: [{ required: true, message: '请输入分类名称' }],
  },
  {
    name: 'index',
    label: '分类排序',
    type: 'number',
    placeholder: '请输入分类排序',
    initialValue: 0,
    rules: [{ required: true, message: '请输入分类排序' }],
  },
];

export const ModifyCategory = forwardRef(({ onFinish }: ModifyCategoryProps, ref) => {
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [updateItem, setUpdateItem] = useState<CategoryListItemDataType | null>();
  const dispatch = useAppDispatch();
  const [form] = useForm();
  const onCancel = () => {
    setVisible(false);
    form.resetFields();
  };
  const onSubmit = async () => {
    setLoading(true);
    try {
      const formValues = await form.validateFields();
      const params = {
        name: formValues.name,
        index: +formValues.index,
      };
      if (isUpdate) {
        await dispatch(
          updateCategoryAction({
            ...params,
            _id: updateItem?._id || '',
          })
        );
      } else {
        await dispatch(addCategoryAction(params));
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
  const open = (editForm?: CategoryListItemDataType) => {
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
        index: updateItem.index,
      });
    }
  }, [updateItem]);

  return (
    <Drawer
      title="添加分类"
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
