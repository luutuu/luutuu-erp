import React from 'react';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const PageLoader: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} percent={'auto'} delay={0} />
    </div>
  );
};

export default PageLoader;