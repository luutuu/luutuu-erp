import { InputProps, Select } from "antd";
import { UserSelectTable, UserTableRefProvideMembers } from "./table";
import { UserItemTypedef } from "@/apis/setting/user";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

interface UserSelectProps extends Omit<InputProps, "value" | "onChange"> {
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  multiple?: boolean;
  options?: { label: string; value: string }[];
}
export interface UserSelectProvideMembers {}
const _UserSelect = forwardRef<UserSelectProvideMembers, UserSelectProps>(
  ({ value, onChange, placeholder, multiple, options: defaultOptions }, ref) => {
    const [options, setOptions] = useState<{ label: string; value: string }[]>([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const userSelectTableRef = useRef<UserTableRefProvideMembers>(null);

    const onUserSelect = (selectedRowKeys: React.Key[], selectedRows: UserItemTypedef[]) => {
      onChange?.(selectedRowKeys.map((item) => item.toString()));
      setOptions(selectedRows.map((item) => ({ label: item.name, value: item._id })));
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
        mode={multiple ? "multiple" : undefined}
        value={value}
        options={options}
        onSearch={onSearch}
        showSearch={true}
        placeholder={placeholder || "请选择人员"}
        onDeselect={onDeselect}
        open={dropdownOpen}
        onDropdownVisibleChange={(open) => setDropdownOpen(open)}
        dropdownRender={() => (
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <UserSelectTable selectRowKeys={value} multiple={multiple} onSelect={onUserSelect} ref={userSelectTableRef} />
          </div>
        )}
      />
    );
  }
);
_UserSelect.displayName = "UserSelect";

export const UserSelect = _UserSelect;
