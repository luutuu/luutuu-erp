import { CheckOutlined, CloseOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Form, Input, InputNumber, Switch, Flex, Button, Col } from 'antd';
import { FormItemProps, Rule } from 'antd/es/form';
import { useEffect } from 'react';

export enum TableSearchFormItemTypeEnum {
  INPUT,
  INPUTNUMBER,
  SWITCH,
  CUSTOM,
}
export type TableSearchOptionsItemTypedef = {
  type: TableSearchFormItemTypeEnum;
  name: string;
  label: string;
  rules?: Rule[];
  formItemProps?: FormItemProps;
  contentProps?: { [key: string]: any };
  itemRender?: React.FC;
  contentRender?: React.FC;
  placeholder?: string;
  fieldProps?: { [key: string]: any };
  customRender?: () => React.ReactNode;
};

export interface TableSearchTypedef {
  options: TableSearchOptionsItemTypedef[];
  loading?: boolean;
  onFinish: (params: { [key: string]: any }) => any;
  extraBtns?: React.ReactNode[];
  ininitialValues?: { [key: string]: any };
}

const TableSearch: React.FC<TableSearchTypedef> = ({ ininitialValues, options, onFinish, loading, extraBtns }) => {
  const [form] = Form.useForm();
  useEffect(() => {
    if (ininitialValues) {
      form.setFieldsValue(ininitialValues);
    }
  }, [ininitialValues]);
  return (
    <Form
      form={form}
      name="table-search"
      onFinish={onFinish}
      autoComplete="off"
      layout="inline"
      className="table-search"
    >
      {options.map((item) => {
        return (
          <Form.Item key={item.name} label={item.label} name={item.name} rules={item.rules}>
            {item.type === TableSearchFormItemTypeEnum.INPUT ? (
              <Input autoComplete="off" placeholder={item.placeholder} {...(item.fieldProps || {})} />
            ) : item.type === TableSearchFormItemTypeEnum.INPUTNUMBER ? (
              <InputNumber min={0} style={{ width: '100%' }} placeholder={item.placeholder} />
            ) : item.type === TableSearchFormItemTypeEnum.SWITCH ? (
              <Switch checkedChildren={<CheckOutlined />} unCheckedChildren={<CloseOutlined />} />
            ) : item.type === TableSearchFormItemTypeEnum.CUSTOM && item.customRender ? (
              item.customRender()
            ) : (
              <Input autoComplete="off" placeholder={item.placeholder} />
            )}
          </Form.Item>
        );
      })}
      <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={loading}>
        查询
      </Button>
      <Button htmlType="reset" icon={<ReloadOutlined />} loading={loading}>
        重置
      </Button>
      {extraBtns ? extraBtns : undefined}
      {/* <Col flex={'0 0'} style={{ paddingLeft: '12px' }}>
        <Flex gap="middle">
        </Flex>
      </Col> */}
    </Form>
  );
};
export default TableSearch;
