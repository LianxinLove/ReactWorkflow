/**
 * 卡通风格的 Ant Design 主题配置
 * 包含 token 和组件级别的样式定制
 */
export const cartoonTheme = {
  token: {
    // 1. 色彩体系 - 明亮活泼的卡通色
    colorPrimary: '#ff6b6b',     // 主色：珊瑚红
    colorSuccess: '#51cf66',     // 成功色：鲜绿色
    colorWarning: '#ff922b',     // 警告色：橙色
    colorError: '#ff4757',       // 错误色：亮红色
    colorInfo: '#339af0',        // 信息色：天蓝色
    colorText: '#2d3436',        // 主要文字色
    colorTextSecondary: '#636e72', // 次要文字色
    colorBgContainer: '#ffffff', // 容器背景
    colorBgElevated: '#f8f9fa',  // 悬浮背景

    // 2. 形状与尺寸 - 圆润可爱的卡通风格
    borderRadius: 20,            // 全局大圆角，更卡通
    borderRadiusLG: 32,          // 大型组件圆角
    borderRadiusSM: 12,          // 小型组件圆角
    borderRadiusXS: 8,           // 超小圆角

    // 3. 字体与间距 - 卡通亲和力
    fontFamily: "'Fredoka', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: 16,                // 基础字号
    fontSizeLG: 18,              // 大字号
    fontSizeSM: 14,              // 小字号
    lineHeight: 1.6,             // 宽松行高
    controlHeight: 44,           // 控件高度稍大
    controlHeightSM: 32,         // 小控件高度
    controlHeightLG: 52,         // 大控件高度

    // 4. 阴影与边框 - 柔和立体感
    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.08)',
    boxShadowSecondary: '0 3px 10px rgba(0, 0, 0, 0.06)',
    boxShadowTertiary: '0 1px 4px rgba(0, 0, 0, 0.04)',
    borderColor: '#e9ecef',
    borderColorLight: '#f1f3f4',

    // 5. 间距 - 舒适的卡通布局
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
    margin: 16,
    marginLG: 24,
    marginSM: 8,

    // 6. 动画 - 轻快卡通动效
    motionDurationFast: '0.15s',
    motionDurationMid: '0.3s',
    motionDurationSlow: '0.5s',
    motionEaseInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    motionEaseOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    motionEaseIn: 'cubic-bezier(0.4, 0, 1, 1)',
  },
  components: {
    Button: {
      borderRadius: 24, // 按钮更圆润
      controlHeight: 44,
      fontWeight: 600,
    },
    Card: {
      borderRadius: 20,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
    },
    Input: {
      borderRadius: 16,
      controlHeight: 44,
    },
    Select: {
      borderRadius: 16,
      controlHeight: 44,
    },
  },
};
