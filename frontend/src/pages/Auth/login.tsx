import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/redux/store'; // Adjust the path to your store file
import { Link, useNavigate } from 'react-router';

import { Form, Button, Input, Checkbox, Layout, Typography, Flex } from 'antd';

import { selectAuth } from '@/redux/auth';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { loginAction } from '@/redux/auth/login.actions.ts';
import { LoginParams } from '@/apis/auth/login';
const { Content } = Layout;
const { Title } = Typography;

const LoginPage = () => {
  const {
    login: { isLoading },
  } = useSelector(selectAuth);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const onFinish = async (values: LoginParams) => {
    await dispatch(loginAction(values));
    navigate('/');
  };
  return (
    <Content
      style={{
        maxWidth: '400px',
        margin: '0 auto',
        padding: '24px',
        borderRadius: '4px',
        paddingBottom: '100px',
      }}
    >
      <Title level={1} style={{ marginBottom: '24px' }}>
        登录
      </Title>
      <Form
        layout="vertical"
        name="normal_login"
        className="login-form"
        initialValues={{
          remember: true,
          phone: '19903975969',
          password: '123456',
        }}
        onFinish={onFinish}
      >
        <Form.Item
          label={'手机号'}
          name="phone"
          rules={[
            {
              required: true,
            },
            {
              pattern: /^1[3456789]\d{9}$/,
              message: '请输入正确的手机号',
            },
          ]}
        >
          <Input
            prefix={<UserOutlined className="site-form-item-icon" />}
            type="tel"
            placeholder={'请输入手机号'}
            size="large"
          />
        </Form.Item>
        <Form.Item
          label={'密码'}
          name="password"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="site-form-item-icon" />}
            placeholder={'请输入密码'}
            size="large"
          />
        </Form.Item>
        <Flex justify="space-between" align="center" style={{ marginBottom: '24px' }}>
          <Form.Item name="remember" valuePropName="checked" noStyle>
            <Checkbox>{'记住我'}</Checkbox>
          </Form.Item>
          <Link to="/login/register">{'立即注册'}</Link>
        </Flex>
        <Form.Item>
          <Button type="primary" htmlType="submit" className="login-form-button" loading={isLoading} size="large">
            登 入
          </Button>
        </Form.Item>
      </Form>
    </Content>
  );
};

export default LoginPage;
