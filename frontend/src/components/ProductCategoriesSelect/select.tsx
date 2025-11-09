import { InputProps, Select, SelectProps, Tag } from 'antd';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { CateGoriesSelectTable, CateGoriesSelectTableRefProvideMembers } from './table';
import { ProductCategoriesItemDataType } from '@/redux/product/category.slice';

interface CategoriesSelectProps extends Omit<InputProps, 'value' | 'onChange'> {
  value?: string[] | string;
  onChange?: (value: string[]) => void;
  placeholder?: string;
  multiple?: boolean;
  options?: { label: string; value: string; color: string }[];
  belongTo: string;
}
export interface CategoriesSelectProvideMembers {}
type CustomTagProps = {
  label: React.ReactNode;
  value: any;
  disabled: boolean;
  onClose: (event?: React.MouseEvent<HTMLElement, MouseEvent>) => void;
  closable: boolean;
  isMaxTag: boolean;
};
const tagRender = (props: CustomTagProps, optionItem?: { label: string; value: string; color: string }) => {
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

export const CategoriesSelect = forwardRef<CategoriesSelectProvideMembers, CategoriesSelectProps>(
  ({ value, onChange, placeholder, multiple, options: defaultOptions, belongTo }, ref) => {
    const [options, setOptions] = useState<{ label: string; value: string; color: string }[]>(defaultOptions || []);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const userSelectTableRef = useRef<CateGoriesSelectTableRefProvideMembers>(null);

    const onSelect = (selectedRowKeys: React.Key[], selectedRows: ProductCategoriesItemDataType[]) => {
      onChange?.(selectedRowKeys.map((item) => item.toString()));
      setOptions(selectedRows.map((item) => ({ label: item.name, value: item._id, color: item.color })));
      if (!multiple) setDropdownOpen(false);
    };
    const onDeselect = (value: string) => {
      const selectedRows = options.filter((item) => item.value !== value);
      setOptions(selectedRows);
      onChange?.(selectedRows.map((item) => item.value));
      userSelectTableRef.current?.unSelectRowKey(value);
    };
    useImperativeHandle(ref, () => ({}));

    useEffect(() => {
      if (defaultOptions) {
        setOptions(defaultOptions);
      }
    }, defaultOptions);

    // 防抖处理
    const debounce = (func: (...args: any[]) => void, delay: number) => {
      let timer: NodeJS.Timeout;
      return (...args: any[]) => {
        clearTimeout(timer);
        timer = setTimeout(() => func(...args), delay);
      };
    };

    const onSearch = debounce((value: string) => {
      userSelectTableRef.current?.refreshTable({
        name: value,
      });
    }, 300);

    return (
      <Select
        mode={multiple ? 'multiple' : undefined}
        value={value}
        options={options}
        onSearch={onSearch}
        showSearch={true}
        placeholder={placeholder || '请选择产品分类'}
        onDeselect={onDeselect}
        open={dropdownOpen}
        tagRender={(props) =>
          tagRender(
            props,
            options.find((item) => item.value === props.value)
          )
        }
        onDropdownVisibleChange={(open) => setDropdownOpen(open)}
        dropdownRender={() => (
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <CateGoriesSelectTable
              selectRowKeys={typeof value === 'string' ? [value] : value}
              multiple={multiple}
              onSelect={onSelect}
              ref={userSelectTableRef}
              belongTo={belongTo}
            />
          </div>
        )}
      />
    );
  }
);
