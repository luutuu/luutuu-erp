import Drawer from '@/components/Drawer';
import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ReadOrgResponseData } from '@/apis/setting/org.ts';
import { UserForm, UserFormRefProvideMembers } from './UserForm';
import { onAddUser, onUpdateUser, UserItemTypedef } from '@/apis/setting/user';

export type UserModifyComponentRefProvideMembers = {
  open(currentNode?: ReadOrgResponseData): void;
  open(currentNode: undefined, updateUser: UserItemTypedef): void;
  close: () => void;
};

export type UserModifyComponentPropsTypedef = {
  onFinish: () => void;
};

export const UserModifyComponent = forwardRef<UserModifyComponentRefProvideMembers, UserModifyComponentPropsTypedef>(
  ({ onFinish }, ref) => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [currentNode, setCurrentNode] = useState<ReadOrgResponseData | undefined>(undefined);
    const [updateUser, setUpdateUser] = useState<UserItemTypedef | undefined>(undefined);
    const userFormRef = useRef<UserFormRefProvideMembers>(null);

    const open = (currentNode?: ReadOrgResponseData, updateUser?: UserItemTypedef) => {
      if (updateUser) {
        // 修改
        setIsUpdate(true);
        setUpdateUser(updateUser);
      } else {
        setIsUpdate(false);
        setCurrentNode(currentNode);
      }
      setIsDrawerOpen(true);
    };

    const close = () => {
      setIsDrawerOpen(false);
      setCurrentNode(undefined);
      setUpdateUser(undefined);
    };

    const onSubmit = async () => {
      setLoading(true);
      try {
        const formValues = await userFormRef.current?.validateFields();
        if (formValues) {
          try {
            if (isUpdate) {
              const response = await onUpdateUser({ ...formValues, _id: updateUser?._id || '' });
              if (!response.success) throw response;
            } else {
              const response = await onAddUser(formValues);
              if (!response.success) throw response;
            }
            onFinish();
          } catch (error) {
            console.error(error);
          }
        }
        close();
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };

    useImperativeHandle(ref, () => ({
      open,
      close,
    }));

    const initialValues = useMemo(() => {
      return isUpdate
        ? {
            orgId: updateUser?.orgId,
            name: updateUser?.name,
            phone: updateUser?.phone,
            roles: updateUser?.roles,
            enable: updateUser?.enable,
            _id: updateUser?._id,
          }
        : { orgId: currentNode?._id, roles: currentNode?.roles, enable: true };
    }, [currentNode, isUpdate, updateUser]);

    return (
      <Drawer
        title={isUpdate ? '修改人员' : '添加人员'}
        placement="right"
        onCancel={close}
        open={isDrawerOpen}
        width={500}
        onOk={onSubmit}
        loading={loading}
      >
        <UserForm ref={userFormRef} open={isDrawerOpen} initialValues={initialValues} />
      </Drawer>
    );
  }
);
