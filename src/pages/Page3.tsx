import { useState } from 'react';
import { Button, Modal } from 'antd';
import SubComponent from '../components/SubComponent';
import '../styles/Page3.scss';

/**
 * 页面3组件
 * 包含调查问卷表单
 */
const Page3: React.FC = () => {
  // 表单数据状态
  const [formData, setFormData] = useState<Record<string, unknown>>({});

  // 弹窗状态
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);

  /**
   * 显示弹窗
   */
  const showModal = () => {
    setIsModalVisible(true);
  };

  /**
   * 隐藏弹窗
   */
  const handleCancel = () => {
    setIsModalVisible(false);
  };

  // JSON Schema定义
  const schema = {
    type: 'object',
    properties: {
      satisfaction: {
        type: 'integer',
        title: '满意度评分',
        description: '请为我们的服务打分（1-10分）',
        minimum: 1,
        maximum: 10
      },
      feedback: {
        type: 'string',
        title: '反馈意见',
        description: '请留下您的宝贵意见'
      },
      recommend: {
        type: 'boolean',
        title: '是否推荐',
        description: '您会向朋友推荐我们的服务吗？'
      },
      visitDate: {
        type: 'string',
        title: '访问日期',
        description: '请选择您访问的日期',
        format: 'date'
      },
      interests: {
        type: 'array',
        title: '兴趣爱好',
        description: '请选择您的兴趣爱好（可多选）',
        items: {
          type: 'string',
          enum: ['阅读', '运动', '音乐', '旅行', '烹饪', '摄影', '编程']
        }
      },
      frequency: {
        type: 'string',
        title: '使用频率',
        description: '您使用类似服务的频率',
        enum: ['每天', '每周', '每月', '偶尔', '首次使用']
      }
    },
    required: ['satisfaction']
  };

  return (
    <div>
      <h2>页面3 - 调查问卷</h2>
      <div className="page-grid">
        <SubComponent
          title="用户调查表单"
          schema={schema}
          data={formData}
          onChange={setFormData}
        />
      </div>

      {/* 提交按钮 */}
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Button type="primary" onClick={showModal} size="large">
          提交
        </Button>
      </div>

      {/* 弹窗 */}
      <Modal
        title="调查结果"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="close" onClick={handleCancel}>
            关闭
          </Button>
        ]}
      >
        <div>
          <p><strong>满意度评分：</strong>{`${formData.satisfaction ?? '未评分'}`}</p>
          <p><strong>反馈意见：</strong>{`${formData.feedback ?? '未填写'}`}</p>
          <p><strong>是否推荐：</strong>{formData.recommend ? '是' : '否'}</p>
          <p><strong>访问日期：</strong>{`${formData.visitDate ?? '未选择'}`}</p>
          <p><strong>兴趣爱好：</strong>{Array.isArray(formData.interests) && formData.interests.length > 0 ? (formData.interests as string[]).join(', ') : '未选择'}</p>
          <p><strong>使用频率：</strong>{`${formData.frequency ?? '未选择'}`}</p>
        </div>
      </Modal>
    </div>
  );
};

export default Page3;