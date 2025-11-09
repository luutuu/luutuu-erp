import { useRef } from 'react';
import dayjs from 'dayjs';
import Drawer from '@/components/Drawer';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { OrderListItemDataType } from '@/apis/order';
import { QuotationForm, QuotationFormProvideMembers } from './QuotationForm';
import { pageStoreOptions } from './customer.potential';

export interface ModifyProps {}
export interface ModifyProvideMembers {
  open: (editForm?: OrderListItemDataType) => void;
  close: () => void;
}
type TableDataItemTypedef = OrderListItemDataType;

export const CustomerPotentialQuotationModify = forwardRef<ModifyProvideMembers, ModifyProps>(
  ({}: ModifyProps, ref) => {
    const [visible, setVisible] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [updateItem, setUpdateItem] = useState<TableDataItemTypedef>();
    const { modifyLoading: loading } = useAppSelector(pageStoreOptions.selector);
    const dispatch = useAppDispatch();
    const quotationFormRef = useRef<QuotationFormProvideMembers>(null);

    const onCancel = () => {
      setVisible(false);
    };

    const afterOpenChange = (open?: boolean) => {
      if (!open) {
        setUpdateItem(undefined);
        quotationFormRef.current?.getFormInstance().resetFields();
      }
    };

    const open = (target?: TableDataItemTypedef) => {
      setIsUpdate(!!target);
      setUpdateItem(target || undefined);
      setVisible(true);
    };

    const onSubmit = async () => {
      const formValues = await quotationFormRef.current?.getFormInstance().validateFields();
      const params = {
        ...formValues,
        color: typeof formValues.color === 'object' ? formValues.color.toHexString() : formValues.color,
        manager: typeof formValues.manager === 'object' ? formValues.manager?.[0] : formValues.manager,
        customer: typeof formValues.customer === 'object' ? formValues.customer?.[0] : formValues.customer,
        taxesId: typeof formValues.taxesId === 'object' ? formValues.taxesId?.[0] : formValues.taxesId,
        content: formValues.content.map((item: any) => ({
          ...item,
          productId: typeof item.productId === 'object' ? item.productId?.[0] : item.productId,
        })),
        endDate: dayjs(formValues.endDate).valueOf(),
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

    return (
      <Drawer
        title={isUpdate ? '修改客户报价单' : '新增客户报价单'}
        placement="right"
        onCancel={onCancel}
        width={1000}
        onOk={onSubmit}
        open={visible}
        loading={loading}
        afterOpenChange={afterOpenChange}
      >
        <QuotationForm customerType="potential" updateItem={updateItem} ref={quotationFormRef} />
      </Drawer>
    );
  }
);
