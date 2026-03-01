import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Checkbox, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Login.scss';

/**
 * 登录页面组件
 * 扁平化、简约设计
 */
const Login: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // 如果已登录，重定向到主页
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // 初始化时恢复记住的账号
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedRemember = localStorage.getItem('rememberMe') === 'true';

    if (storedUser && storedRemember) {
      try {
        const userData = JSON.parse(storedUser);
        form.setFieldsValue({
          username: userData.username,
          remember: true,
        });
      } catch (error) {
        console.error('恢复账号信息失败:', error);
      }
    }
  }, [form]);

  /**
   * 表单提交处理
   * @param {Object} values - 表单值
   */
  const onFinish = async (values: Record<string, unknown>) => {
    setLoading(true);
    try {
      const success = await login(values.username as string, values.password as string, Boolean(values.remember));
      if (success) {
        message.success('登录成功！');
        navigate('/');
      } else {
        message.error('用户名或密码错误！');
      }
    } catch (error) {
      message.error('登录失败，请重试！');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* 标题 */}
        <div className="login-header">
          <h1 className="login-title">登录</h1>
          <p className="login-subtitle">请输入您的账号和密码</p>
        </div>

        {/* 表单 */}
        <Form
          form={form}
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          layout="vertical"
          className="login-form"
        >
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名！' },
              { min: 3, message: '用户名至少3个字符！' },
            ]}
            className="form-item"
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="用户名"
              autoComplete="username"
              className="form-input"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码！' },
              { min: 6, message: '密码至少6个字符！' },
            ]}
            className="form-item"
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
              autoComplete="current-password"
              className="form-input"
            />
          </Form.Item>

          <Form.Item name="remember" valuePropName="checked" className="form-checkbox">
            <Checkbox>记住账号</Checkbox>
          </Form.Item>

          <Form.Item className="form-item">
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="form-button"
            >
              登录
            </Button>
          </Form.Item>

          {/* 演示账号提示 */}
          <div className="demo-account">
            <div className="demo-label">演示账号</div>
            <div className="demo-credentials">admin / 123456</div>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default Login;