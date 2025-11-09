import descImg from '@/assets/work.svg';
import logoText from '@/assets/logo-text.svg';

import { Row, Col, Layout, Typography } from 'antd';

import { Outlet } from 'react-router';
const { Content } = Layout;
const { Title } = Typography;

const LoginPage = () => {
  return (
    <Layout>
      <Row>
        <Col
          xs={{ span: 0, order: 2 }}
          sm={{ span: 0, order: 2 }}
          md={{ span: 11, order: 1 }}
          lg={{ span: 14, order: 1 }}
          style={{
            minHeight: '100vh',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'column',
            }}
          >
            <Title style={{ width: '60%', marginBottom: 0 }}>
              <img src={logoText} alt="logo" style={{ height: '80px' }} />
            </Title>
            <Title level={1} style={{ marginTop: 0, width: '60%', marginBottom: 0, fontWeight: 'bold' }}>
              <span style={{ color: 'rgb(61 61 61)', fontSize: '26px', verticalAlign: 'baseline' }}>ERP/CRM</span>
            </Title>
            <img src={descImg} alt="logo" style={{ width: '60%' }} />
          </div>
        </Col>
        <Col
          xs={{ span: 24, order: 1 }}
          sm={{ span: 24, order: 1 }}
          md={{ span: 13, order: 2 }}
          lg={{ span: 10, order: 2 }}
          style={{
            minHeight: '100vh',
            background: 'white',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Outlet />
        </Col>
      </Row>
    </Layout>
  );
};

export default LoginPage;
