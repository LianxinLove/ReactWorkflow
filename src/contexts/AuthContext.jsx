import { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * 认证上下文
 * 管理用户登录状态和用户信息
 */
const AuthContext = createContext();

/**
 * 认证提供者组件
 * @param {Object} props - 组件属性
 * @param {ReactNode} props.children - 子组件
 */
export const AuthProvider = ({ children }) => {
  // 用户状态
  const [user, setUser] = useState(null);
  // 登录状态
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // 加载状态
  const [loading, setLoading] = useState(true);

  // 初始化时从 localStorage 恢复状态
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedRemember = localStorage.getItem('rememberMe') === 'true';

    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('解析存储的用户数据失败:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('rememberMe');
      }
    }
    setLoading(false);
  }, []);

  /**
   * 登录函数
   * @param {string} username - 用户名
   * @param {string} password - 密码
   * @param {boolean} rememberMe - 是否记住账号
   * @returns {Promise<boolean>} 登录是否成功
   */
  const login = async (username, password, rememberMe) => {
    // 模拟登录验证（实际项目中应调用API）
    if (username === 'admin' && password === '123456') {
      const userData = { username, id: 1, role: 'admin' };
      setUser(userData);
      setIsAuthenticated(true);

      // 持久化用户信息到 localStorage，保证刷新后仍然保持登录状态
      localStorage.setItem('user', JSON.stringify(userData));
      // 仍然保留 rememberMe 标记以备将来使用（例如自动登出策略）
      localStorage.setItem('rememberMe', rememberMe ? 'true' : 'false');

      return true;
    }
    return false;
  };

  /**
   * 登出函数
   */
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    // 清理持久化存储
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * 使用认证上下文的钩子
 * @returns {Object} 认证上下文值
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内部使用');
  }
  return context;
};