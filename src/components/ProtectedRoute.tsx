import { Navigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import '../styles/ProtectedRoute.scss';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * 受保护的路由组件
 * 未登录用户将被重定向到登录页
 * @param {Object} props - 组件属性
 * @param {ReactNode} props.children - 要保护的组件
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  // 显示加载状态
  if (loading) {
    return (
      <div className="protected-route-loading">
        加载中...
      </div>
    );
  }

  // 如果未认证，重定向到登录页
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 已认证，渲染子组件
  return children;
};

// propTypes removed; using TypeScript types instead

export default ProtectedRoute;