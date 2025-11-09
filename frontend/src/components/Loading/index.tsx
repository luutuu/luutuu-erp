import { LoadingOutlined } from '@ant-design/icons';
import { Spin } from 'antd';

export interface LoadingFCProps {
  isloading: boolean;
}

const Loading: React.FC<ReactFCChildrenProps & LoadingFCProps> = ({ children, isloading }: ReactFCChildrenProps & LoadingFCProps) => {
  return <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} spinning={isloading} percent="auto" >
    {children}
  </Spin>
}
export default Loading;
