import Drawer from '@/components/Drawer';
import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ReadOrgResponseData } from '@/apis/setting/org.ts';
import { useAppDispatch } from '@/redux/store.ts';
import { addOrgAction, updateOrgAction } from '@/redux/setting/org.actions';
import { OrgForm, OrgFormRefProvideMembers } from '@/pages/Setting/Org/OrgForm.tsx';

export type ModifyComponentRefProvideMembers = {
  open: (currentNode: ReadOrgResponseData, isUpdate?: boolean) => void;
  close: () => void;
};

export type ModifyComponentPropsTypedef = {
  onFinish: () => void;
};

export const ModifyComponent = forwardRef<ModifyComponentRefProvideMembers, ModifyComponentPropsTypedef>(
  ({ onFinish }, ref) => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [currentNode, setCurrentNode] = useState<ReadOrgResponseData | null>(null);
    const dispatch = useAppDispatch();
    const orgFormRef = useRef<OrgFormRefProvideMembers>(null);

    const open = (currentNode: ReadOrgResponseData, isUpdate?: boolean) => {
      setIsUpdate(!!isUpdate);
      setCurrentNode(currentNode);
      setIsDrawerOpen(true);
    };

    const close = () => {
      setIsDrawerOpen(false);
      setCurrentNode(null);
    };

    const onSubmit = async () => {
      setLoading(true);
      try {
        const formValues = await orgFormRef.current?.validateFields();
        if (formValues && !isUpdate) {
          await dispatch(addOrgAction(formValues));
        }
        if (formValues && isUpdate && currentNode && currentNode._id) {
          await dispatch(
            updateOrgAction({
              ...formValues,
              _id: currentNode._id,
            })
          );
        }
        onFinish();
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };

    useImperativeHandle(
      ref,
      (): ModifyComponentRefProvideMembers => ({
        open,
        close,
      })
    );

    const initialValues = useMemo(() => {
      return isUpdate
        ? {
            pid: currentNode?.pid,
            name: currentNode?.name,
            roles: currentNode?.roles,
            _id: currentNode?._id,
          }
        : { pid: currentNode?._id, roles: currentNode?.roles };
    }, [currentNode, isUpdate]);

    return (
      <Drawer
        title={isUpdate ? '修改组织' : '添加组织'}
        placement="right"
        onCancel={close}
        open={isDrawerOpen}
        width={500}
        onOk={onSubmit}
        loading={loading}
      >
        <OrgForm ref={orgFormRef} open={isDrawerOpen} initialValues={initialValues} />
      </Drawer>
    );
  }
);
