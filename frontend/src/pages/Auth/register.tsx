import {
  getSmsCaptchaAction,
  onRegisterCheckPhoneAction,
  smsCaptchaVerifyAction,
  toRegisterAction,
} from '@/redux/auth/register.actions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { UserOutlined, LockOutlined, PhoneOutlined, VerifiedOutlined, SafetyOutlined } from '@ant-design/icons';
import { Form, Input, Checkbox, Button, Typography, Layout, Space, Popover, message, notification } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import './register.css';
import { checkPhone, RegisterParamsTypedef } from '@/apis/auth/register';
import { selectRegister } from '@/redux/auth';
import { useNavigate } from 'react-router';
const { Title } = Typography;
const { Content } = Layout;

const RegisterComponent = () => {
  const [form] = useForm();
  const [captchaVisible, setCaptchaVisible] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState<string>();
  const [sliderImage, setSliderImage] = useState<string>();
  const [captchaId, setCaptchaId] = useState<string>();
  const [isVerifying, setIsVerifying] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(0);
  const [sliderY, setSliderY] = useState(0); // Y轴位置固定为0
  const [smsTimeout, setSmsTimeout] = useState<number>(0);
  const { loading } = useAppSelector(selectRegister);
  const [notificationApi, contextHolder] = notification.useNotification();
  const trackRef = useRef<HTMLDivElement>(null);
  const sliderPositionRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const onFinish = async (values: RegisterParamsTypedef) => {
    const registerStatus = await dispatch(toRegisterAction(values));
    if (registerStatus.data?.success) {
      toLogin();
    }
  };

  const toLogin = () => {
    navigate('/login');
  };

  const onStartSmsTimeout = useCallback(() => {
    setSmsTimeout(60);
    const timer = setInterval(() => {
      setSmsTimeout((prev = 0) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0; // 重置为0
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    sliderPositionRef.current = sliderPosition;
  }, [sliderPosition]);

  const verifyCaptcha = useCallback(async () => {
    if (!captchaId) return;
    setIsVerifying(true);
    try {
      const phone = form.getFieldValue('phone');
      if (!phone) {
        notificationApi.error({
          message: '请输入手机号码',
        });
        return;
      }
      const phoneStatus = await dispatch(onRegisterCheckPhoneAction(phone));
      if (!phoneStatus.data?.success) {
        notificationApi.error({
          message: '手机号已被注册，请更换手机号。',
        });
        setCaptchaVisible(false);
        throw phoneStatus;
      }
      const response = await dispatch(
        smsCaptchaVerifyAction({
          id: captchaId,
          x: Math.round(sliderPositionRef.current).toString(),
          phone: phone,
        })
      );

      if (response?.data?.success) {
        notificationApi.success({
          message: '验证码发送成功，请查收短信，有效期5分钟。',
        });
        setCaptchaVisible(false);
        onStartSmsTimeout();
        // 这里可以添加获取短信验证码的逻辑
      } else {
        // 重置滑块位置
        setSliderPosition(0);
        // 重新获取验证码
        onGetSmsCaptcha();
      }
    } catch (error) {
      setSliderPosition(0);
      onGetSmsCaptcha();
    } finally {
      setIsVerifying(false);
    }
  }, [captchaId, form]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();

      // 确保只添加一次事件监听器
      const moveHandler = (moveEvent: MouseEvent) => {
        if (!containerRef.current || !trackRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const trackRect = trackRef.current.getBoundingClientRect();
        const clickX = moveEvent.clientX - containerRect.left;
        const maxPosition = containerRect.width - 50; // 50 is the width of sliderImage

        // 计算滑块位置
        let newPosition = clickX - 25; // 25 is half of sliderImage width
        newPosition = Math.max(0, Math.min(newPosition, maxPosition));

        setSliderPosition(newPosition);
      };

      const upHandler = () => {
        // 清理所有事件监听器
        document.removeEventListener('mousemove', moveHandler);
        document.removeEventListener('mouseup', upHandler);

        // 用户松开鼠标时自动验证
        verifyCaptcha();
      };

      // 添加事件监听器
      document.addEventListener('mousemove', moveHandler);
      document.addEventListener('mouseup', upHandler);
    },
    [verifyCaptcha]
  );

  const onGetSmsCaptcha = async () => {
    try {
      await form.validateFields(['phone']);
    } catch (errorInfo) {
      notificationApi.error({
        message: '请输入手机号码',
      });
      return false;
    }
    const { id, backgroundImage, sliderImage, sliderY } = await dispatch(getSmsCaptchaAction());
    setSliderY(sliderY);
    setCaptchaId(id);
    setBackgroundImage(backgroundImage);
    setSliderImage(sliderImage);
    setCaptchaVisible(true);
    setSliderPosition(0);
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
        立即注册
      </Title>
      <Form
        layout="vertical"
        name="normal_register"
        className="register-form"
        form={form}
        initialValues={{
          remember: true,
        }}
        onFinish={onFinish}
      >
        <Form.Item
          label={'名称'}
          name="name"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input prefix={<UserOutlined className="site-form-item-icon" />} placeholder={'请输入名称'} size="large" />
        </Form.Item>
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
            prefix={<PhoneOutlined rotate={90} className="site-form-item-icon" />}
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
        <Form.Item
          label={'确认密码'}
          name="password2"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="site-form-item-icon" />}
            placeholder={'请确认密码'}
            size="large"
          />
        </Form.Item>
        <Form.Item
          label={'验证码'}
          name="smsCode"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Space.Compact style={{ width: '100%' }}>
            <Input
              prefix={<SafetyOutlined className="site-form-item-icon" />}
              placeholder={'请输入验证码'}
              size="large"
            />
            <Popover
              onOpenChange={(visible) => !visible && setCaptchaVisible(false)}
              placement="topLeft"
              content={
                <div className="captcha-container" ref={containerRef}>
                  {backgroundImage && (
                    <img
                      src={backgroundImage}
                      alt="背景图"
                      style={{ width: '100%', height: '150px', display: 'block' }}
                    />
                  )}
                  {sliderImage && (
                    <img
                      src={sliderImage}
                      alt="滑块图"
                      style={{
                        position: 'absolute',
                        top: sliderY,
                        left: sliderPosition,
                        width: '50px',
                        height: '50px',
                        cursor: 'pointer',
                        touchAction: 'none',
                      }}
                    />
                  )}
                  {/* 滑轨 */}
                  <div ref={trackRef} className="slider-track">
                    <div
                      className="slider-button"
                      style={{ left: `${sliderPosition + 25}px` }} // 25是滑块宽度的一半
                      onMouseDown={handleMouseDown}
                    />
                  </div>
                  {isVerifying && <div className="captcha-loading">验证中...</div>}
                </div>
              }
              trigger="click"
              open={captchaVisible}
            >
              <Button size="large" disabled={smsTimeout > 0} onClick={onGetSmsCaptcha}>
                {smsTimeout > 0 ? `${smsTimeout}秒后重新获取` : '获取验证码'}
              </Button>
            </Popover>
          </Space.Compact>
        </Form.Item>
        <Form.Item
          name="agreement"
          valuePropName="checked"
          rules={[
            {
              validator: (_, value) =>
                value ? Promise.resolve() : Promise.reject(new Error('请阅读并同意用户协议和隐私政策')),
            },
          ]}
        >
          <Checkbox>
            我已阅读并同意{' '}
            <a href="https://www.luutuu.com/agreement.html" target="_blank">
              用户协议
            </a>{' '}
            和{' '}
            <a href="https://www.luutuu.com/privacy.html" target="_blank">
              隐私政策
            </a>
          </Checkbox>
        </Form.Item>
        <Form.Item>
          <Space size={'large'}>
            <Button type="primary" htmlType="submit" className="login-form-button" loading={loading} size="large">
              立即注册
            </Button>
            <Button type="default" size="large" onClick={toLogin}>
              前往登录
            </Button>
          </Space>
        </Form.Item>
      </Form>
      {contextHolder}
    </Content>
  );
};

export default RegisterComponent;
