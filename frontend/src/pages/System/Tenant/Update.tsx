import { forwardRef, useImperativeHandle, useState } from 'react';
import { Drawer, Form, Input, Button, Space, Switch, Select } from 'antd';
import { TenantListItemTypedef, TenantPlanTypeText } from '@/apis/setting/tenant';

interface CreateOrUpdateMenuProps {
  onChange?: () => void;
}

export type OpenType = 'add' | 'update';
export type UpdateTenantRefProvideMembers = {
  open: (updateItem: TenantListItemTypedef) => void;
  close: () => void;
};

const UpdateTenant = forwardRef<UpdateTenantRefProvideMembers, CreateOrUpdateMenuProps>(({ onChange }, ref) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

  const open = (updateItem: TenantListItemTypedef) => {
    form.setFieldsValue({
      plan: updateItem.plan,
      enable: updateItem.enable,
      _id: updateItem._id,
    });
    setVisible(true);
  };
  const close = () => {
    form.resetFields();
    setVisible(false);
  };

  useImperativeHandle(ref, () => ({
    open,
    close,
  }));

  const onSave = async () => {
    form.submit();
  };

  const handleFinish = async (fields: any) => {
    if (onChange) {
      onChange();
    }
    close();
  };

  return (
    <Drawer
      title={'修改'}
      width={400}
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
        <Form.Item name="plan" label="计划" rules={[{ required: true, message: '请选择计划' }]}>
          <Select
            options={Object.keys(TenantPlanTypeText).map((item) => ({
              label: TenantPlanTypeText[item as unknown as keyof typeof TenantPlanTypeText],
              value: -item,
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
        <Form.Item name="_id" label="_id" hidden={true}>
          <Input hidden={true} />
        </Form.Item>
      </Form>
    </Drawer>
  );
});

export default UpdateTenant;
