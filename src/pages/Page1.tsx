import { useState } from 'react';
import { Button, Modal } from 'antd';
import SubComponent from '../components/SubComponent';
import '../styles/Page1.scss';

/**
 * 页面1组件
 * 包含用户信息表单
 */
const Page1: React.FC = () => {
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
      name: {
        type: 'string',
        title: '姓名',
        description: '请输入您的姓名'
      },
      age: {
        type: 'integer',
        title: '年龄',
        description: '请输入您的年龄',
        minimum: 1,
        maximum: 120
      },
      city: {
        type: 'string',
        title: '城市',
        description: '请选择您所在的城市',
        enum: ['北京', '上海', '广州', '深圳', '杭州', '南京', '苏州', '其他']
      }
    },
    required: ['name', 'age']
  };

  return (
    <div>
      <h2>页面1 - 用户信息</h2>
      <div className="page-grid">
        <SubComponent
          title="用户信息表单"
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
        title="用户信息"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="close" onClick={handleCancel}>
            关闭
          </Button>
        ]}
      >
        <div>
          <p><strong>姓名：</strong>{`${formData.name ?? '未填写'}`}</p>
          <p><strong>年龄：</strong>{`${formData.age ?? '未填写'}`}</p>
          <p><strong>城市：</strong>{`${formData.city ?? '未填写'}`}</p>
        </div>
      </Modal>
    </div>
  );
};

export default Page1;