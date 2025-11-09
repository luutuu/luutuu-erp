import Drawer from '@/components/Drawer';
import FormItems, { FormItemTypedef } from '@/components/Form/FormItems';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Form, Tag, UploadFile } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { forwardRef, use, useCallback, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import { selectProductCategory } from '@/redux/product';
import { AddProductParamsTypedef, ProductItemDataTypedef } from '@/apis/product/product';
import { addProductAction, updateProductAction } from '@/redux/product/product.actions';
import { CategoriesSelect } from '@/components/ProductCategoriesSelect/select';
import { UploadImages } from '@/components/Upload/UploadImages';
import { productCategoryBelongTo } from '@/redux/product/category.slice';
import { SelectOptionsItemTypedef, SelectTable } from '@/components/GenerateSelect/table.select';
import { listSupplier, ListSupplierParamsTypedef, SupplierListItemDataType } from '@/apis/supplier';
import { categoryTableSelectColumns, supplierTableSelectColumns } from '@/components/GenerateSelect/tableColumns';
import { CategoryListItemDataType, listCategory, ListCategoryParamsTypedef } from '@/apis/category';

export interface ModifyProductProps {}
export interface ModifyProductProvideMembers {
  open: (editForm?: ProductItemDataTypedef) => void;
  close: () => void;
}

type CustomTagProps = {
  label: React.ReactNode;
  value: any;
  disabled: boolean;
  onClose: (event?: React.MouseEvent<HTMLElement, MouseEvent>) => void;
  closable: boolean;
  isMaxTag: boolean;
};
const tagRender = (props: CustomTagProps, optionItem?: CategoryListItemDataType) => {
  const { label, value, closable, onClose } = props;
  const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };
  return (
    <Tag
      color={optionItem ? optionItem.color : undefined}
      onMouseDown={onPreventMouseDown}
      closable={closable}
      onClose={onClose}
      style={{ marginInlineEnd: 4 }}
    >
      {label}
    </Tag>
  );
};

export const ModifyProduct = forwardRef<ModifyProductProvideMembers, ModifyProductProps>(
  ({}: ModifyProductProps, ref) => {
    const [visible, setVisible] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [updateItem, setUpdateItem] = useState<ProductItemDataTypedef | null>();
    const [isPurchase, setIsPurchase] = useState(false);
    const dispatch = useAppDispatch();
    const { modifyLoading: loading } = useAppSelector(selectProductCategory);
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

    const open = (target?: ProductItemDataTypedef) => {
      setIsUpdate(!!target);
      setUpdateItem(target || null);
      setIsPurchase(false);
      setVisible(true);
    };

    const onSubmit = async () => {
      const formValues = await form.validateFields();
      const params: AddProductParamsTypedef = {
        ...formValues,
        isPurchase: !!formValues.isPurchase,
        images: formValues.images,
        categoryId: formValues.categoryId?.[0], // 产品
        purchaseSupplier: formValues.purchaseSupplier?.[0], // 产品
      };
      if (isUpdate && updateItem?._id) {
        await dispatch(
          updateProductAction({
            ...params,
            _id: updateItem?._id,
          })
        );
      } else {
        await dispatch(addProductAction(params));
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
          enable: updateItem.enable,
          desc: updateItem.desc,
          unit: updateItem.unit, // 单位
          categoryId: [updateItem.categoryId],
          purchaseSupplier: [updateItem.purchaseSupplier], // 产品分类ID
          isPurchase: updateItem.isPurchase, // 是否从供应商采购
          isSale: updateItem.isSale, // 是否促销
          stock: updateItem.stock, // 库存数量
          stockWarning: updateItem.stockWarning, // 库存预警数量
          price: updateItem.price, // 产品价格
          cost: updateItem.cost, // 产品成本
          images: updateItem.images.map(
            (item, index): UploadFile<string> => ({
              uid: index.toString(),
              name: item.name,
              url: item.url,
            })
          ), // 产品图片
        });
        setIsPurchase(updateItem.isPurchase);
      } else {
        form.setFieldsValue({});
      }
    }, [updateItem]);

    const onFormValuesChange = (changedValues: any) => {
      if (changedValues.hasOwnProperty('isPurchase')) {
        setIsPurchase(changedValues.isPurchase);
      }
    };

    const onPreSupplierEcho = useCallback((): SupplierListItemDataType[] => {
      return updateItem && updateItem.isPurchase && updateItem.purchaseSupplier && updateItem.supplier
        ? ([{ _id: updateItem.supplier._id, name: updateItem.supplier.name }] as unknown as SupplierListItemDataType[])
        : [];
    }, [updateItem]);

    const onPreCategoryEcho = useCallback((): CategoryListItemDataType[] => {
      return updateItem && updateItem.category
        ? ([
            {
              _id: updateItem.category._id,
              name: updateItem.category.name,
              color: updateItem.category.color,
            },
          ] as unknown as CategoryListItemDataType[])
        : [];
    }, [updateItem]);

    const purchaseSupplier: FormItemTypedef[] = useMemo(() => {
      return isPurchase
        ? [
            {
              name: 'purchaseSupplier',
              label: '供应商',
              type: 'custom',
              placeholder: '请选择供应商',
              rules: [{ required: true, message: '请选择供应商' }],
              colspan: 12,
              customRender: () => (
                <SelectTable<SupplierListItemDataType, ListSupplierParamsTypedef>
                  load={listSupplier}
                  onPreEcho={onPreSupplierEcho}
                  placeholder="请选择供应商"
                  columns={supplierTableSelectColumns}
                  selectExtraProps={{
                    popupMatchSelectWidth: 380,
                  }}
                />
                // <SupplierSelect
                //   options={
                //     updateItem && updateItem.isPurchase && updateItem.purchaseSupplier && updateItem.supplier
                //       ? [{ value: updateItem.supplier._id, label: updateItem.supplier.name }]
                //       : []
                //   }
                // />
              ),
            },
          ]
        : [];
    }, [isPurchase, updateItem]);

    const productCategoryField: FormItemTypedef = useMemo(() => {
      return {
        name: 'categoryId',
        label: '产品分类',
        type: 'custom',
        customRender: () => (
          <SelectTable<CategoryListItemDataType, ListCategoryParamsTypedef>
            load={(params: PaginationConvention.SearchParams<ListCategoryParamsTypedef>) =>
              listCategory({ ...params, belongTo: productCategoryBelongTo })
            }
            onPreEcho={onPreCategoryEcho}
            placeholder="请选择产品分类"
            columns={categoryTableSelectColumns}
            selectExtraProps={{
              popupMatchSelectWidth: 480,
            }}
          />
        ),
        rules: [{ required: true, message: '请选择产品分类' }],
      };
    }, [updateItem]);

    const formItems: FormItemTypedef[] = useMemo(
      () => [
        {
          name: 'name',
          label: '产品名称',
          type: 'text',
          placeholder: '请输入产品名称',
          rules: [{ required: true, message: '请输入产品名称' }],
        },
        productCategoryField,
        {
          name: 'isPurchase',
          label: '是否供应商采购',
          type: 'switch',
          colspan: isPurchase ? 12 : 24,
        },
        ...purchaseSupplier,
        {
          name: 'unit',
          label: '产品单位',
          type: 'text',
          placeholder: '请输入产品单位（如：件、个、箱等）',
          rules: [{ required: true, message: '请输入产品单位' }],
        },
        {
          name: 'stock',
          label: '产品库存数量',
          type: 'number',
          placeholder: '请输入库存数量',
          rules: [{ required: true, message: '请输入产品库存数量' }],
          colspan: 12,
          fieldProps: {
            style: {
              width: '100%',
            },
          },
        },
        {
          name: 'stockWarning',
          label: '产品库存预警数量',
          type: 'number',
          placeholder: '请输入产品库存预警数量',
          initialValue: 10,
          rules: [{ required: true, message: '请输入产品库存预警数量' }],
          colspan: 12,
          fieldProps: {
            style: {
              width: '100%',
            },
          },
        },
        {
          name: 'price',
          label: '产品价格',
          type: 'number',
          placeholder: '请输入产品价格',
          initialValue: 0,
          rules: [{ required: true, message: '请输入产品价格' }],
          colspan: 12,
          fieldProps: {
            style: {
              width: '100%',
            },
          },
        },
        {
          name: 'cost',
          label: '产品成本',
          type: 'number',
          placeholder: '请输入产品成本',
          initialValue: 0,
          rules: [{ required: true, message: '请输入产品成本' }],
          colspan: 12,
          fieldProps: {
            style: {
              width: '100%',
            },
          },
        },
        {
          name: 'desc',
          label: '描述',
          type: 'textarea',
          placeholder: '请输入描述',
          fieldProps: {
            style: {
              height: 100,
            },
          },
          rules: [{ required: true, message: '请输入描述' }],
        },
        // todo : 上传产品图片
        {
          name: 'images',
          label: '产品图片',
          type: 'custom',
          customRender: () => <UploadImages />, // 这里可以替换为实际的图片上传组件
          rules: [{ required: true, message: '请上传产品图片' }],
        },
        {
          name: 'isSale',
          label: '是否促销',
          type: 'switch',
          initialValue: false,
          colspan: 12,
          rules: [{ required: true }],
        },
        {
          name: 'enable',
          label: '是否启用',
          type: 'switch',
          initialValue: true,
          colspan: 12,
          rules: [{ required: true }],
        },
      ],
      [isPurchase, purchaseSupplier, productCategoryField]
    );
    return (
      <Drawer
        title={isUpdate ? '修改产品' : '新增产品'}
        placement="right"
        onCancel={onCancel}
        width={800}
        onOk={onSubmit}
        loading={loading}
        open={visible}
        afterOpenChange={afterOpenChange}
      >
        <Form form={form} layout="vertical" onValuesChange={onFormValuesChange}>
          <FormItems gutter={24} items={formItems} />
        </Form>
      </Drawer>
    );
  }
);
