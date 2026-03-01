import React, { useState, useRef } from 'react';
import { Input, Button, message, Modal } from 'antd';
import { SaveOutlined, CopyOutlined, DownloadOutlined } from '@ant-design/icons';
import Toolbox from '../components/Toolbox';
import WorkflowCanvas, { NodeData } from '../components/WorkflowCanvas';
import DynamicForm from '../components/DynamicForm';
import type { Node, Edge } from 'reactflow';
import '../styles/WorkflowEditor.scss';

type Position = { x: number; y: number; };

// Simplified selected node type containing id, data and position
export type SelectedNode = {
  id: string;
  data: NodeData;
  position: Position;
  [key: string]: any;
} | null;

type WorkflowData = {
  name: string;
  timestamp: string;
  nodes: Array<{ id: string; type: string; position: Position; data: NodeData }>;
  edges: Edge[];
  isTemplate?: boolean;
};

interface WorkflowRef { getWorkflowData: () => WorkflowData | null; }

const WorkflowEditor: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<SelectedNode>(null);
  const [workflowName, setWorkflowName] = useState<string>('');
  const [workflowData, setWorkflowData] = useState<WorkflowData | null>(null);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>('');
  const workflowCanvasRef = useRef<WorkflowRef | null>(null);

  const handleNodeClick = (node: Node | null) => {
    // convert to SelectedNode if possible
    const sn = node as SelectedNode;
    if (sn) {
      setSelectedNode({
        ...sn,
        data: {
          ...sn.data,
          formData: { ...(sn.data.formData || {}) },
        },
      });
    } else {
      setSelectedNode(null);
    }
  };

  const handleNodeDataChange = (nodeId: string, newData: Record<string, unknown>) => {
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
      ...data,
      name: workflowName,
      timestamp: new Date().toISOString(),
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
      ...data,
      name: workflowName,
      timestamp: new Date().toISOString(),
      isTemplate: true,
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
            // onNodeDataChange is not a prop of WorkflowCanvas; data flows via events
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
              schema={(selectedNode.data.schema || {}) as import('../components/DynamicForm').JsonSchema}
              data={selectedNode.data.formData || {}}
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
