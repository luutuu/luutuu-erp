import React from 'react';
import { Form as AntdForm, Input, Button, Switch, Row, Col, FormItemProps, InputNumber } from 'antd';
import { Gutter } from 'antd/es/grid/row';

export interface FormItemTypedef {
  name: string;
  label: string;
  type: 'text' | 'password' | 'number' | 'textarea' | 'switch' | 'custom';
  placeholder?: string;
  rules?: any[];
  initialValue?: any;
  customRender?: () => React.ReactNode; // 新增支持自定义渲染的表单项
  fieldProps?: any;
  formItemProps?: FormItemProps;
  colspan?: number;
}

interface FormProps {
  items: FormItemTypedef[];
  gutter?: Gutter | [Gutter, Gutter];
}

const FormItems = ({ items, gutter }: FormProps) => {
  return (
    <Row gutter={gutter}>
      {items.map(
        (item, index) =>
          item && (
            <Col span={item.colspan === undefined || typeof item.colspan !== 'number' ? 24 : item.colspan} key={index}>
              <AntdForm.Item
                key={item.name}
                name={item.name}
                label={item.label}
                rules={item.rules}
                initialValue={item.initialValue}
                {...(item.formItemProps || {})}
              >
                {item.type === 'text' && <Input {...(item.fieldProps || {})} placeholder={item.placeholder} />}
                {item.type === 'switch' && <Switch {...(item.fieldProps || {})} />}
                {item.type === 'textarea' && (
                  <Input.TextArea {...(item.fieldProps || {})} placeholder={item.placeholder} />
                )}
                {item.type === 'password' && (
                  <Input.Password {...(item.fieldProps || {})} placeholder={item.placeholder} />
                )}
                {item.type === 'number' && <InputNumber {...(item.fieldProps || {})} placeholder={item.placeholder} />}
                {item.type === 'custom' && item.customRender && item.customRender()}
              </AntdForm.Item>
            </Col>
          )
      )}
    </Row>
  );
};

export default FormItems;
