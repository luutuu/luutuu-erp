import { Modal, ModalProps } from "antd";
import { UserSelect, UserSelectPropsTypedef, UserSelectProvideMembers } from "./index.tsx";
import { UserItemTypedef } from "@/apis/setting/user.ts";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { createRoot } from 'react-dom/client';

export interface SelectModalPropsTypedef {
  contentProps?: UserSelectPropsTypedef;
  modalProps?: ModalProps;
  onCancel?: () => void;
  onOk?: (selectedRows: UserItemTypedef[]) => void;
}

export interface SelectModalProvideMembers {
  open: () => void;
  close: () => void;
}

const UserSelectModal = forwardRef(({
  contentProps = {},
  modalProps = {},
  onCancel: _onCancel = () => {},
  onOk: _onOk = () => {},
}: SelectModalPropsTypedef, ref) => {
  const [visible, setVisible] = useState(false);
  const userSelectRef = useRef<UserSelectProvideMembers>(null);
  const onOk = () => {
    const selectedRows = userSelectRef.current?.getSelectedRows() || [];
    _onOk(selectedRows);
  };
  const onCancel = () => {
    setVisible(false);
    _onCancel();
  };

  useImperativeHandle(ref, () => ({
    open: () => {
      setVisible(true);
    },
    close: onCancel,
  }))


  return (
    <Modal onCancel={onCancel} onOk={onOk} width={800} title="请选择人员" open={visible} {...modalProps}>
      <UserSelect {...contentProps} ref={userSelectRef} />
    </Modal>
  );
});

// const _onSelectUserDialog = (
//   _onOk: SelectModalPropsTypedef["onOk"] = () => {},
//   _onCancel = () => {},
//   contentProps = {},
//   modalProps = {}
// ) => {

//   const element = document.createElement("div");
//   const root = createRoot(element);
//   document.body.appendChild(element);

//   const onClose = () => {
//     root.unmount();
//     document.body.removeChild(element);
//   }

//   const onOk = (selectedRows: UserItemTypedef[]) => {
//     _onOk(selectedRows);
//     onClose();
//   }
//   const onCancel = () => {
//     _onCancel();
//     onClose();
//   };
//   root.render(<SelectModal contentProps={contentProps} modalProps={modalProps} onCancel={onCancel} onOk={onOk} />);

//   return {
//     close: onClose,
//   };
// };

// export const onSelectUserDialog = (contentProps: UserSelectPropsTypedef = {}, modalProps: ModalProps = {}) => {
//   return new Promise((resolve, reject) => {
//     _onSelectUserDialog(
//       (selectedRows: UserItemTypedef[]) => {
//         resolve(selectedRows);
//       },
//       () => {
//         reject();
//       },
//       contentProps,
//       modalProps
//     );
//   });
// };
