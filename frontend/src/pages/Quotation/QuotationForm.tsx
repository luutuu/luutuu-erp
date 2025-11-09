import { CustomerListItemDataType, ListCustomerParamsTypedef, listCustomer, CustomerStatusEnum } from '@/apis/customer';
import {
  OrderStatusEnum,
  OrderContractTypeObject,
  OrderStatusEnumObject,
  DraftOrderStatusEnumObject,
  OrderListItemDataType,
  QuotationStatusEnumObject,
} from '@/apis/order';
import { ProductItemDataTypedef, ListProductParamsTypedef, listProduct } from '@/apis/product/product';
import { TaxesListItemDataType, ListTaxesParamsTypedef, listTaxes } from '@/apis/setting/taxes';
import { UserItemTypedef, ReadUserListByOrgIdParams, readUserListByOrgId } from '@/apis/setting/user';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { SelectTable } from '@/components/GenerateSelect/table.select';
import {
  customerTableSelectColumns,
  managerTableSelectColumns,
  productTableSelectColumns,
  taxesTableSelectColumns,
} from '@/components/GenerateSelect/tableColumns';
import { readDefaultTaxesAction } from '@/redux/setting/taxes.actions';
import { useAppDispatch } from '@/redux/store';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Form, Descriptions, Row, Col, Input, InputNumber, Button, DatePicker, Select } from 'antd';
import form, { FormInstance } from 'antd/es/form';
import dayjs from 'dayjs';
import Decimal from 'decimal.js';
import React, { useCallback, useEffect, useImperativeHandle, useState } from 'react';
import { forwardRef } from 'react';

export type QuotationFormProps = {
  updateItem: OrderListItemDataType | undefined;
  customerType?: 'customer' | 'potential';
};

export type QuotationFormProvideMembers = {
  getFormInstance: () => FormInstance;
};

export const QuotationForm = forwardRef<QuotationFormProvideMembers, QuotationFormProps>(
  ({ updateItem, customerType }: QuotationFormProps, ref) => {
    const [form] = Form.useForm();
    const dispatch = useAppDispatch();
    const [taxesDefaultRow, setTaxesDefaultRow] = useState<TaxesListItemDataType | null>();

    useImperativeHandle(ref, () => ({
      getFormInstance: () => form,
    }));

    useEffect(() => {
      if (updateItem) {
        form.setFieldsValue({
          desc: updateItem.desc,
          manager: [updateItem.manager],
          customer: [updateItem.customer],
          endDate: dayjs(updateItem.endDate),
          taxes: updateItem.taxes,
          taxesId: [updateItem.taxesId],
          contactType: updateItem.contactType.toString(),
          contact: updateItem.contact,
          content: updateItem.content?.map((item) => ({
            ...item,
            productId: [item.productId],
          })),
          status: updateItem.status.toString(),
          subTotalPrice: updateItem.subTotalPrice,
          totalPrice: updateItem.totalPrice,
        });
      } else {
        form.setFieldsValue({
          status: OrderStatusEnum.QUOTATION_DRAFT.toString(),
        });
        initialDefaultTaxes();
      }
    }, [updateItem]);

    const initialDefaultTaxes = async () => {
      const defaultRow = await dispatch(readDefaultTaxesAction());
      if (defaultRow) {
        setTaxesDefaultRow(defaultRow);
        form.setFieldsValue({
          taxesId: [defaultRow._id],
          taxes: defaultRow.value,
          taxesName: defaultRow.name,
        });
        calculateProductTotalPrice();
      }
    };

    const onSelectCustomer = (values: string[], customers: CustomerListItemDataType[]) => {
      form.setFieldsValue({
        customerName: customers[0].name,
        contactType: customers[0].contactType.toString(),
        contact: customers[0].contact,
      });
    };

    const onSelectManager = (values: string[], users: UserItemTypedef[]) => {
      form.setFieldsValue({
        managerName: users[0].name,
      });
    };

    const onSelectProduct = (value: string[], product: ProductItemDataTypedef[], key: React.Key) => {
      if (product && product[0]) {
        form.setFieldValue(['content', key, 'unit'], product[0].unit);
        form.setFieldValue(['content', key, 'productName'], product[0].name);
        form.setFieldValue(['content', key, 'quantity'], 1);
        form.setFieldValue(['content', key, 'price'], product[0].price);
        calculateProductPrice(key);
      }
    };

    const calculateProductPrice = (key: React.Key) => {
      const itemTotalPrice = new Decimal(form.getFieldValue(['content', key, 'price'])).mul(
        form.getFieldValue(['content', key, 'quantity'])
      );
      form.setFieldValue(['content', key, 'totalPrice'], itemTotalPrice.toFixed(2, Decimal.ROUND_DOWN));
      calculateProductSubTotalPrice();
      calculateProductTotalPrice();
    };

    const onTaxesChange = (value: string[], taxes: TaxesListItemDataType[]) => {
      if (taxes && taxes[0]) {
        form.setFieldValue('taxes', taxes[0].value);
        form.setFieldValue('taxesName', taxes[0].name);
        calculateProductTotalPrice();
      }
    };

    const calculateProductSubTotalPrice = () => {
      const content = form.getFieldValue('content');
      let totalPrice = new Decimal(0);
      if (content && content.length > 0) {
        content.map((item: { totalPrice: number }) => {
          if (item && item.totalPrice) {
            totalPrice = new Decimal(totalPrice).add(new Decimal(item.totalPrice));
          }
        });
      }
      form.setFieldValue('subTotalPrice', totalPrice.toFixed(2, Decimal.ROUND_DOWN));
    };

    const calculateProductTotalPrice = () => {
      const subTotal = new Decimal(form.getFieldValue('subTotalPrice') || 0);
      form.setFieldValue(
        'totalPrice',
        subTotal
          .mul(new Decimal(form.getFieldValue('taxes') || 0).div(100))
          .add(subTotal)
          .toFixed(2, Decimal.ROUND_DOWN)
      );
    };

    const onPreCustomerEcho = useCallback((): CustomerListItemDataType[] => {
      return updateItem
        ? ([
            {
              _id: updateItem.customer,
              name: updateItem.customerName,
            },
          ] as CustomerListItemDataType[])
        : [];
    }, [updateItem]);

    const onPreManagerEcho = useCallback((): UserItemTypedef[] => {
      return updateItem
        ? ([
            {
              _id: updateItem.manager,
              name: updateItem.managerName,
            },
          ] as UserItemTypedef[])
        : [];
    }, [updateItem]);

    const onPreTaxesEcho = useCallback((): TaxesListItemDataType[] => {
      return updateItem
        ? ([
            {
              _id: updateItem.taxesId,
              name: updateItem.taxesName,
            },
          ] as TaxesListItemDataType[])
        : taxesDefaultRow
          ? [taxesDefaultRow]
          : [];
    }, [updateItem, taxesDefaultRow]);

    const onPreProductEcho = useCallback(
      (key: number): ProductItemDataTypedef[] => {
        return updateItem && updateItem.content && updateItem.content[key]
          ? ([
              {
                _id: updateItem.content[key].productId,
                name: updateItem.content[key].productName,
              },
            ] as ProductItemDataTypedef[])
          : [];
      },
      [updateItem]
    );

    const formItems: FormItemTypedef[] = [
      {
        name: 'customer',
        label: customerType === 'potential' ? '潜在客户' : '客户',
        type: 'custom',
        placeholder: customerType === 'potential' ? '潜在客户' : '客户',
        colspan: 8,
        rules: [{ required: true, message: `请选择${customerType === 'potential' ? '潜在客户' : '客户'}` }],
        customRender() {
          return (
            <SelectTable<CustomerListItemDataType, ListCustomerParamsTypedef>
              load={(params) =>
                listCustomer({
                  ...params,
                  status: customerType === 'potential' ? CustomerStatusEnum.INFORMAL : CustomerStatusEnum.FORMAL,
                })
              }
              placeholder={`请选择${customerType === 'potential' ? '潜在客户' : '客户'}`}
              onPreEcho={onPreCustomerEcho}
              onChange={onSelectCustomer}
              columns={customerTableSelectColumns}
            />
          );
        },
      },
      {
        name: 'customerName',
        label: `${customerType === 'potential' ? '潜在客户' : '客户'}名称`,
        type: 'text',
        colspan: 0,
        formItemProps: {
          hidden: true,
        },
      },
      {
        name: 'contactType',
        label: '联系类型',
        type: 'custom',
        rules: [{ required: true, message: '请选择联系类型' }],
        colspan: 8,
        customRender() {
          return (
            <Select
              placeholder="请选择联系类型"
              options={Object.keys(OrderContractTypeObject).map((item) => ({
                label: OrderContractTypeObject[item as unknown as keyof typeof OrderContractTypeObject],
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
        colspan: 8,
        rules: [{ required: true, message: '请输入联系方式' }],
      },
      {
        name: 'status',
        label: '报价单状态',
        type: 'custom',
        colspan: 8,
        placeholder: '请选择报价单状态',
        rules: [{ required: true, message: '请选择报价单状态' }],
        customRender() {
          return (
            <Select
              options={Object.keys(QuotationStatusEnumObject).map((item) => ({
                label: QuotationStatusEnumObject[item as unknown as keyof typeof QuotationStatusEnumObject],
                value: item,
              }))}
            />
          );
        },
      },
      {
        name: 'manager',
        label: '负责人',
        type: 'custom',
        colspan: 8,
        placeholder: '请选择负责人',
        rules: [{ required: true, message: '请选择负责人' }],
        customRender() {
          return (
            <SelectTable<UserItemTypedef, ReadUserListByOrgIdParams>
              load={readUserListByOrgId}
              onChange={onSelectManager}
              onPreEcho={onPreManagerEcho}
              placeholder="请选择客户"
              columns={managerTableSelectColumns}
            />
          );
        },
      },
      {
        name: 'managerName',
        label: '客户名称',
        type: 'text',
        colspan: 0,
        formItemProps: {
          hidden: true,
        },
      },
      {
        name: 'endDate',
        label: '截止日期',
        type: 'custom',
        colspan: 8,
        placeholder: '请输入截止日期',
        rules: [{ required: true, message: '请输入截止日期' }],
        customRender() {
          return <DatePicker style={{ width: '100%' }} placeholder="请输入截止日期" format={'YYYY-MM-DD'} />;
        },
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
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          content: [{}],
        }}
      >
        <Descriptions style={{ paddingBottom: 24 }}>
          <Descriptions.Item label="注意">
            <span style={{ color: 'rgba(0,0,0,0.45)' }}>
              在创建报价单时选择的客户、产品、产品信息、税率等一经保存将形成快照，原信息修改后报价单内的信息将不再会同步更新。
            </span>
          </Descriptions.Item>
        </Descriptions>
        <FormItems gutter={12} items={formItems} />
        <div className="form-list-container">
          <Form.List name="content">
            {(fields, { add, remove }) => (
              <Row gutter={12}>
                {fields.map(({ key, name, ...restField }, index) => (
                  <React.Fragment key={key}>
                    <Col span={6}>
                      <Form.Item
                        {...restField}
                        name={[name, 'productId']}
                        label={index === 0 ? '产品' : undefined}
                        rules={[{ required: true, message: '请选择产品' }]}
                      >
                        <SelectTable<ProductItemDataTypedef, ListProductParamsTypedef>
                          load={listProduct}
                          onChange={(value, product) => onSelectProduct(value, product, key)}
                          selectExtraProps={{
                            popupMatchSelectWidth: 500,
                          }}
                          onPreEcho={() => onPreProductEcho(key)}
                          columns={productTableSelectColumns}
                        />
                      </Form.Item>
                      <Form.Item {...restField} name={[name, 'productName']} hidden>
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={4}>
                      <Form.Item
                        {...restField}
                        label={index === 0 ? '单位' : undefined}
                        name={[name, 'unit']}
                        rules={[{ required: true, message: '产品单位' }]}
                      >
                        <Input placeholder="产品单位" readOnly />
                      </Form.Item>
                    </Col>
                    <Col span={3}>
                      <Form.Item
                        {...restField}
                        label={index === 0 ? '数量' : undefined}
                        name={[name, 'quantity']}
                        rules={[{ required: true, message: '请输入数量' }]}
                      >
                        <InputNumber
                          onChange={() => calculateProductPrice(key)}
                          style={{ width: '100%' }}
                          placeholder="请输入数量"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={5}>
                      <Form.Item
                        {...restField}
                        label={index === 0 ? '单价' : undefined}
                        name={[name, 'price']}
                        rules={[{ required: true, message: '请输入单价' }]}
                      >
                        <InputNumber
                          onChange={() => calculateProductPrice(key)}
                          prefix="￥"
                          style={{ width: '100%' }}
                          placeholder="请输入单价"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={5}>
                      <Form.Item {...restField} label={index === 0 ? '合计' : undefined} name={[name, 'totalPrice']}>
                        <InputNumber prefix="￥" readOnly style={{ width: '100%' }} placeholder="合计" />
                      </Form.Item>
                    </Col>
                    <Col span={1}>
                      {fields.length > 1 && (
                        <Form.Item label={index === 0 ? ' ' : undefined}>
                          <Button
                            onClick={() => remove(name)}
                            size="small"
                            type="text"
                            icon={<MinusCircleOutlined />}
                          ></Button>
                        </Form.Item>
                      )}
                    </Col>
                  </React.Fragment>
                ))}
                <Col span={24}>
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    添加项目
                  </Button>
                </Col>
              </Row>
            )}
          </Form.List>
        </div>
        <Row gutter={12} style={{ padding: '24px 12px 12px' }}>
          <Col span={16}></Col>
          <Col span={2} style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Form.Item layout="horizontal" label="小计"></Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item layout="horizontal" name={'subTotalPrice'}>
              <InputNumber prefix="￥" readOnly style={{ width: '100%' }} placeholder="小计" />
            </Form.Item>
          </Col>
          <Col span={14}></Col>
          <Col span={4}>
            <Form.Item
              label={undefined}
              layout="horizontal"
              name={'taxesId'}
              rules={[{ required: true, message: '请输入税率' }]}
            >
              <SelectTable<TaxesListItemDataType, ListTaxesParamsTypedef>
                load={listTaxes}
                labelField="name"
                selectExtraProps={{ style: { width: '100%' }, popupMatchSelectWidth: 300 }}
                onChange={onTaxesChange}
                onPreEcho={onPreTaxesEcho}
                placeholder="请选择税率"
                columns={taxesTableSelectColumns}
              />
            </Form.Item>
            <Form.Item name={'taxesName'} hidden>
              <Input />
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item label={undefined} name={'taxes'}>
              <InputNumber controls={false} readOnly style={{ width: '100%' }} placeholder="税率" suffix="%" />
            </Form.Item>
          </Col>
          <Col span={16}></Col>
          <Col span={2} style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Form.Item layout="horizontal" label="合计"></Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item label={undefined} name={'totalPrice'}>
              <InputNumber prefix="￥" readOnly style={{ width: '100%' }} placeholder="合计" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    );
  }
);
