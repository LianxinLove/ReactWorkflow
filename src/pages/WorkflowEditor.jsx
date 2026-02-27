import React, { useState, useRef } from 'react';
import { Input, Button, message, Modal } from 'antd';
import { SaveOutlined, CopyOutlined, DownloadOutlined } from '@ant-design/icons';
import Toolbox from '../components/Toolbox';
import WorkflowCanvas from '../components/WorkflowCanvas';
import DynamicForm from '../components/DynamicForm';
import '../styles/WorkflowEditor.scss';

const WorkflowEditor = () => {
  const [selectedNode, setSelectedNode] = useState(null);
  const [workflowName, setWorkflowName] = useState('');
  const [workflowData, setWorkflowData] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const workflowCanvasRef = useRef(null);

  const handleNodeClick = (node) => {
    // clone to avoid shared references between nodes
    if (node) {
      setSelectedNode({
        ...node,
        data: {
          ...node.data,
          formData: { ...(node.data.formData || {}) },
        },
      });
    } else {
      setSelectedNode(null);
    }
  };

  const handleNodeDataChange = (nodeId, newData) => {
    // dispatch event so WorkflowCanvas updates its internal state
    window.dispatchEvent(
      new CustomEvent('node-form-change', { detail: { id: nodeId, data: { ...newData } } })
    );

    // update the currently selected node copy as well
    if (selectedNode && selectedNode.id === nodeId) {
      setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, formData: { ...newData } } });
    }
  };

  const handleSubmit = () => {
    if (!workflowName.trim()) {
      message.warning('请输入工作流名称');
      return;
    }
    const data = workflowCanvasRef.current?.getWorkflowData();
    if (!data || (data.nodes.length === 0 && data.edges.length === 0)) {
      message.warning('工作流为空，请先添加节点');
      return;
    }
    setWorkflowData({
      name: workflowName,
      timestamp: new Date().toISOString(),
      ...data,
    });
    setModalTitle(`工作流信息 - ${workflowName}`);
    setIsModalVisible(true);
  };

  const handleSaveAsTemplate = () => {
    if (!workflowName.trim()) {
      message.warning('请先输入工作流名称');
      return;
    }
    const data = workflowCanvasRef.current?.getWorkflowData();
    if (!data || (data.nodes.length === 0 && data.edges.length === 0)) {
      message.warning('工作流为空，请先添加节点');
      return;
    }
    setWorkflowData({
      name: workflowName,
      timestamp: new Date().toISOString(),
      isTemplate: true,
      ...data,
    });
    setModalTitle(`保存为模板 - ${workflowName}`);
    setIsModalVisible(true);
  };

  const handleCopyWorkflowData = () => {
    if (workflowData) {
      const jsonString = JSON.stringify(workflowData, null, 2);
      navigator.clipboard.writeText(jsonString).then(() => {
        message.success('工作流数据已复制到剪贴板');
      });
    }
  };

  const handleDownloadWorkflowData = () => {
    if (workflowData) {
      const jsonString = JSON.stringify(workflowData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${workflowData.name || 'workflow'}_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      message.success('工作流已下载');
    }
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 80px)' }}>
      {/* 左侧工具箱 */}
      <div style={{ width: 220, borderRight: '1px solid #eee', padding: 12 }}>
        <Toolbox />
      </div>

      {/* 中间工作流画布 */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
        {/* 浮动导航栏 */}
        <div className="workflow-nav-bar">
          <div className="workflow-nav-content">
            <label>Workflow Name:</label>
            <Input
              placeholder="请输入工作流名称"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              onPressEnter={handleSubmit}
            />
            <Button type="primary" onClick={handleSubmit}>
              提交
            </Button>
            <Button
              icon={<SaveOutlined />}
              onClick={handleSaveAsTemplate}
            >
              保存为模板
            </Button>
          </div>
        </div>

        {/* 工作流画布 */}
        <div style={{ flex: 1, position: 'relative', paddingTop: 60 }}>
          <WorkflowCanvas 
            ref={workflowCanvasRef} 
            onNodeClick={handleNodeClick} 
            onNodeDataChange={handleNodeDataChange} 
          />
        </div>
      </div>

      {/* 右侧面板 */}
      <div className="workflow-right-panel">
        {selectedNode ? (
          <div>
            <h3>{selectedNode.data.label || '未命名节点'}</h3>
            <DynamicForm
              key={selectedNode.id}
              schema={selectedNode.data.schema}
              data={selectedNode.data.formData}
              onChange={(newData) => handleNodeDataChange(selectedNode.id, newData)}
            />
          </div>
        ) : (
          <p style={{ color: '#999', textAlign: 'center', marginTop: 20 }}>
            请点击工作流中的节点以编辑其属性
          </p>
        )}
      </div>

      {/* 工作流数据展示模态框 */}
      <Modal
        title={modalTitle}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        width={700}
        footer={[
          <Button key="close" onClick={() => setIsModalVisible(false)}>
            关闭
          </Button>,
          <Button key="copy" icon={<CopyOutlined />} onClick={handleCopyWorkflowData}>
            复制
          </Button>,
          <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={handleDownloadWorkflowData}>
            下载
          </Button>,
        ]}
      >
        <div style={{ maxHeight: 400, overflowY: 'auto', backgroundColor: '#f5f5f5', padding: 12, borderRadius: 4 }}>
          <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: 12, color: '#333' }}>
            {workflowData ? JSON.stringify(workflowData, null, 2) : '无数据'}
          </pre>
        </div>
      </Modal>
    </div>
  );
};

export default WorkflowEditor;
