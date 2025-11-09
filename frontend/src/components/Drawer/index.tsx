import React, { useEffect, useRef } from 'react';
import { Drawer as AntdDrawer, Button, Space, DrawerProps as AntdDrawerProps } from 'antd';
import './index.css';

interface DrawerProps extends AntdDrawerProps {
  onCancel: () => void;
  onOk?: () => void;
  loading?: boolean;
}

const Drawer: React.FC<DrawerProps> = (props: DrawerProps) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    requestAnimationFrame(() => {
      if (props.open) {
        if (bodyRef.current) {
          bodyRef.current.scrollTop = 0;
        }
      }
    });
  }, [props.open]);
  const onCancel = () => {
    if (props.loading) return;
    props.onCancel();
  };
  return (
    <AntdDrawer
      className="custom-antd-drawer"
      footer={
        props.footer || (
          <Space style={{ padding: '12px 0' }}>
            <Button type="primary" loading={props.loading} onClick={props.onOk}>
              保存
            </Button>
            <Button onClick={onCancel} loading={props.loading}>
              取消
            </Button>
          </Space>
        )
      }
      onClose={onCancel}
      {...props}
      loading={false}
    >
      <div ref={bodyRef} className="custom-drawer-body">
        {props.children}
      </div>
    </AntdDrawer>
  );
};

export default Drawer;
