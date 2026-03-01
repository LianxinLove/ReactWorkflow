import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { ConfigProvider, Button } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';
import { cartoonTheme } from './theme';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Page1 from './pages/Page1';
import Page2 from './pages/Page2';
import Page3 from './pages/Page3';
import WorkflowEditor from './pages/WorkflowEditor';
import './styles/App.scss';

/**
 * 主应用内容组件
 * 包含需要认证的路由配置和导航栏
 */
function AppContent() {
  // 使用 useNavigate 钩子进行路由跳转
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  /**
   * 导航按钮点击处理函数
   * @param {string} path - 目标路由路径
   */
  const handleNavigate = (path: string) => {
    navigate(path);
  };

  /**
   * 登出处理函数
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <ConfigProvider theme={cartoonTheme}>
      {/* 固定导航栏 */}
      <nav className="navbar">
        <h1 className="navbar-title">卡通风格路由应用</h1>
        <div className="navbar-nav">
          {isAuthenticated && (
            <>
              <div className="navbar-links">
                <Button type="text" onClick={() => handleNavigate('/')}>
                  首页
                </Button>
                <Button type="text" onClick={() => handleNavigate('/page1')}>
                  页面1
                </Button>
                <Button type="text" onClick={() => handleNavigate('/page2')}>
                  页面2
                </Button>
                <Button type="text" onClick={() => handleNavigate('/page3')}>
                  页面3
                </Button>
                <Button type="text" onClick={() => handleNavigate('/workflow')}>
                  工作流
                </Button>
              </div>
              <div className="navbar-user">
                <span>欢迎，{user?.username}</span>
                <Button
                  type="text"
                  icon={<LogoutOutlined />}
                  onClick={handleLogout}
                  title="登出"
                />
              </div>
            </>
          )}
        </div>
      </nav>

      {/* 主要内容区域 */}
      <main className="main-content">
        <div className="page-container">
          <Routes>
            <Route
              path="/page1"
              element={
                <ProtectedRoute>
                  <Page1 />
                </ProtectedRoute>
              }
            />
            <Route
              path="/page2"
              element={
                <ProtectedRoute>
                  <Page2 />
                </ProtectedRoute>
              }
            />
            <Route
              path="/page3"
              element={
                <ProtectedRoute>
                  <Page3 />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflow"
              element={
                <ProtectedRoute>
                  <WorkflowEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/"
              element={
                isAuthenticated ? (
                  <div>
                    <h2>欢迎来到主页</h2>
                    <p>使用上方导航栏切换到不同页面。</p>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center' }}>
                    <h2>请先登录</h2>
                    <Button type="primary" onClick={() => handleNavigate('/login')}>
                      去登录
                    </Button>
                  </div>
                )
              }
            />
          </Routes>
        </div>
      </main>
    </ConfigProvider>
  );
}

/**
 * 根应用组件
 * 重新组织路由结构，login独立出来
 */
function RootApp(): React.ReactElement {
  return (
    <Router>
      <Routes>
        {/* 登录页面独立，但需要AuthProvider来检查登录状态 */}
        <Route
          path="/login"
          element={
            <AuthProvider>
              <Login />
            </AuthProvider>
          }
        />

        {/* 需要认证的应用页面 */}
        <Route
          path="/*"
          element={
            <AuthProvider>
              <AppContent />
            </AuthProvider>
          }
        />
      </Routes>
    </Router>
  );
}

export default RootApp;
