import { InputProps, Select, SelectProps, TableColumnsType } from 'antd';
import { ForwardedRef, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { SelectPropsLoadFnTypedef, TableRefProvideMembers, TableSelect } from './table';

export interface SelectOptionsItemTypedef<T> {
  label: string;
  value: string;
  meta: T;
}

interface TableSelectProps<T, S> extends Omit<InputProps, 'value' | 'onChange'> {
  value?: string[];
  onChange?: (value: string[], item: T[]) => void;
  placeholder?: string;
  multiple?: boolean;
  options?: T[];
  labelField?: keyof T;
  valueField?: keyof T;
  load: SelectPropsLoadFnTypedef<T, S>;
  selectExtraProps?: SelectProps;
  searchParamsKey?: keyof S;
  columns?: TableColumnsType<T>;
  onPreEcho?: () => T[];
  tagRender?: (
    props: Parameters<NonNullable<SelectProps['tagRender']>>[0],
    optionItem?: T
  ) => ReturnType<NonNullable<SelectProps['tagRender']>>;
}
export interface SelectProvideMembers {}

export const SelectOrigin = <T extends { [key: string]: any }, S extends { [key: string]: any }>(
  {
    value,
    onChange,
    placeholder,
    multiple,
    options: defaultOptions,
    labelField = 'name',
    valueField = '_id',
    load,
    selectExtraProps = {},
    searchParamsKey = 'name',
    columns,
    onPreEcho,
    tagRender,
  }: TableSelectProps<T, S>,
  ref: React.Ref<SelectProvideMembers>
) => {
  const [options, setOptions] = useState<SelectOptionsItemTypedef<T>[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const userSelectTableRef = useRef<TableRefProvideMembers<T, S>>(null);
  const onPreEchoFlag = useRef(false);

  const onSelect = (selectedRowKeys: React.Key[], selectedRows: T[]) => {
    console.log('onSelect', selectedRowKeys, selectedRows);
    onChange?.(
      selectedRowKeys.map((item) => item.toString()),
      selectedRows
    );
    setOptions([
      ...options,
      ...selectedRows.map((item) => ({ label: item[labelField], value: item[valueField], meta: item })),
    ]);
    if (!multiple) setDropdownOpen(false);
  };

  const onDeselect = (value: string) => {
    const selectedRows = options.filter((item) => item.value !== value);
    setOptions(selectedRows);
    onChange?.(
      selectedRows.map((item) => item.value),
      selectedRows.map((item) => item.meta)
    );
    userSelectTableRef.current?.unSelectRowKey(value);
  };

  const onClear = () => {
    setOptions([]);
    onChange?.([], []);
  };

  useImperativeHandle(ref, () => ({}));

  useEffect(() => {
    if (defaultOptions) {
      setOptions(defaultOptions.map((item) => ({ label: item[labelField], value: item[valueField], meta: item })));
    }
  }, [defaultOptions]);

  useEffect(() => {
    onPreEchoFlag.current = false;
  }, [value]);

  useEffect(() => {
    if (
      value &&
      !onPreEchoFlag.current &&
      !options.some((item) => (value instanceof Array ? value.includes(item.value) : value === item.value))
    ) {
      // 有值，但是没有 options
      if (onPreEcho) {
        onPreEchoFlag.current = true;
        setOptions(onPreEcho().map((item) => ({ label: item[labelField], value: item[valueField], meta: item })));
      }
    }
  }, [value, options]);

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
      [searchParamsKey]: value,
    } as S);
  }, 300);

  return (
    <Select
      mode={multiple ? 'multiple' : undefined}
      value={value}
      options={options}
      onSearch={onSearch}
      showSearch={true}
      placeholder={placeholder || '请选择'}
      onDeselect={onDeselect}
      open={dropdownOpen}
      onClear={onClear}
      allowClear
      onDropdownVisibleChange={(open) => setDropdownOpen(open)}
      tagRender={
        tagRender
          ? (props) => {
              const optionItem = options.find((item) => item.value === props.value);
              console.log(options, optionItem);
              return tagRender(props, optionItem ? optionItem.meta : undefined);
            }
          : undefined
      }
      {...selectExtraProps}
      dropdownRender={() => (
        <div
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <TableSelect<T, S>
            selectRowKeys={value}
            multiple={multiple}
            onSelect={onSelect}
            load={load}
            labelField={labelField}
            ref={userSelectTableRef}
            columns={columns}
          />
        </div>
      )}
    />
  );
};

export const SelectTable = forwardRef(SelectOrigin) as <T, S>(
  props: TableSelectProps<T, S> & { ref?: ForwardedRef<SelectProvideMembers> }
) => ReturnType<typeof SelectOrigin>;
