import { useState } from 'react';
import { Button, Modal } from 'antd';
import SubComponent from '../components/SubComponent';
import '../styles/Page2.scss';

/**
 * 页面2组件
 * 包含联系信息表单
 */
const Page2: React.FC = () => {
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
      email: {
        type: 'string',
        title: '邮箱',
        description: '请输入您的邮箱地址'
      },
      phone: {
        type: 'string',
        title: '电话',
        description: '请输入您的联系电话'
      },
      address: {
        type: 'string',
        title: '地址',
        description: '请输入您的详细地址'
      },
      contactMethod: {
        type: 'string',
        title: '首选联系方式',
        description: '请选择您首选的联系方式',
        enum: ['邮箱', '电话', '短信', '微信']
      }
    },
    required: ['email']
  };

  return (
    <div>
      <h2>页面2 - 联系信息</h2>
      <div className="page-grid">
        <SubComponent
          title="联系信息表单"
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
        title="联系信息"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="close" onClick={handleCancel}>
            关闭
          </Button>
        ]}
      >
        <div>
          <p><strong>邮箱：</strong>{`${formData.email ?? '未填写'}`}</p>
          <p><strong>电话：</strong>{`${formData.phone ?? '未填写'}`}</p>
          <p><strong>地址：</strong>{`${formData.address ?? '未填写'}`}</p>
          <p><strong>首选联系方式：</strong>{`${formData.contactMethod ?? '未选择'}`}</p>
        </div>
      </Modal>
    </div>
  );
};

export default Page2;