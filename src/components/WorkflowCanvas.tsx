import React, { useCallback, useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { Button } from 'antd';
import { DeleteOutlined, UndoOutlined, RedoOutlined } from '@ant-design/icons';
import ReactFlow, {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  Controls,
  Handle,
  Position,
  Node,
  Edge,
  Connection,
  OnNodesChange,
  OnEdgesChange,
  ReactFlowInstance,
  NodeChange,
  EdgeChange,
} from 'reactflow';
import 'reactflow/dist/style.css';
import '../styles/WorkflowCanvas.scss';
import type { JsonSchema } from './DynamicForm';

interface WorkflowCanvasProps {
  onNodeClick?: (node: Node | null) => void; // caller may cast to NodeData
}

export type NodeData = {
  label?: string;
  type?: string;
  schema?: JsonSchema;
  formData?: Record<string, unknown>;
  onDelete?: (id: string) => void;
  [key: string]: unknown;
};

interface WorkflowRef {
  // use any to avoid mismatched shapes with reactflow Node definitions
  getWorkflowData: () => any;
}

let id = 1;
const getId = () => `node_${id++}`;

const defaultSchemas: Record<string, JsonSchema> = {
  input: {
    properties: {
      label: { type: 'string', title: '标签' },
      value: { type: 'string', title: '初始值' },
    },
  },
  transform: {
    properties: {
      label: { type: 'string', title: '标签' },
      script: { type: 'string', title: '处理脚本', description: 'JS 表达式' },
    },
  },
  output: {
    properties: {
      label: { type: 'string', title: '标签' },
      target: { type: 'string', title: '目标' },
    },
  },
};

// Custom node renderer with inline delete button
const NodeWithDelete: React.FC<{id: string; data: NodeData}> = ({ id, data }) => {
  return (
    <div className="custom-node">
      <Handle type="target" position={Position.Left} id="top" isConnectable={true} />
      <div className="custom-node-label">{data.label || data.type}</div>
      <Button
        className="custom-node-delete-btn"
        size="small"
        danger
        type="text"
        icon={<DeleteOutlined style={{ fontSize: 12 }} />}
        onClick={(e) => {
          e.stopPropagation();
          if (typeof data.onDelete === 'function') data.onDelete!(id);
        }}
      />
      <Handle type="source" position={Position.Right} id="bottom" isConnectable={true} />
    </div>
  );
};

const nodeTypes = { custom: NodeWithDelete };

const WorkflowCanvas = forwardRef<WorkflowRef, WorkflowCanvasProps>(({ onNodeClick }, ref) => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [history, setHistory] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [future, setFuture] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const nodesRef = useRef<Node[]>(nodes);
  const edgesRef = useRef<Edge[]>(edges);

  // 暴露获取工作流数据的方法给父组件
  useImperativeHandle(ref, () => ({
    getWorkflowData: () => {
      // 清理nodes数据，移除onDelete回调
      const cleanNodes = nodes.map(node => ({
        id: node.id,
        type: node.type,
        position: node.position,
        // node.data may not strictly match NodeData; leave as-is
        data: { ...(node.data as any) },
      }));
      // edges数据保持原样
      return {
        nodes: cleanNodes,
        edges: edges,
      };
    },
  }), [nodes, edges]);

  useEffect(() => {
    const handler = (e: Event) => {
      const ev = e as CustomEvent<{ id?: string; data?: Record<string, unknown> }>;
      const { id, data } = ev.detail || {};
      if (!id) return;
      // clone incoming data to avoid accidental shared references
      const safeData = data ? { ...data } : {};
      setNodes((nds) => nds.map(n =>
        n.id === id
          ? { ...n, data: { ...(n.data as NodeData), formData: safeData } }
          : n
      ));
    };
    window.addEventListener('node-form-change', handler as EventListener);
    return () => window.removeEventListener('node-form-change', handler as EventListener);
  }, []);

  // keep refs in sync
  useEffect(() => { nodesRef.current = nodes; }, [nodes]);
  useEffect(() => { edgesRef.current = edges; }, [edges]);

  const pushHistory = useCallback(() => {
    setHistory((h) => {
      const next = h.concat([{ nodes: nodesRef.current, edges: edgesRef.current }]);
      return next.slice(-50);
    });
    setFuture([]);
  }, []);

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const last = h[h.length - 1];
      setFuture((f) => f.concat([{ nodes: nodesRef.current, edges: edgesRef.current }]));
      setNodes(last.nodes || []);
      setEdges(last.edges || []);
      if (onNodeClick) onNodeClick(null);
      return h.slice(0, -1);
    });
  }, [onNodeClick]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const last = f[f.length - 1];
      setHistory((h) => h.concat([{ nodes: nodesRef.current, edges: edgesRef.current }]));
      setNodes(last.nodes || []);
      setEdges(last.edges || []);
      if (onNodeClick) onNodeClick(null);
      return f.slice(0, -1);
    });
  }, [onNodeClick]);

  // delete selected nodes or edges
  const deleteSelected = useCallback(() => {
    pushHistory();
    setNodes((nds) => {
      const removedIds = nds.filter((n) => n.selected).map((n) => n.id);
      if (removedIds.length > 0) {
        setEdges((eds) => eds.filter((e) => !removedIds.includes(e.source) && !removedIds.includes(e.target)));
        return nds.filter((n) => !removedIds.includes(n.id));
      }
      // if no nodes selected, remove selected edges
      setEdges((eds) => eds.filter((e) => !e.selected));
      return nds;
    });
    if (onNodeClick) onNodeClick(null);
  }, [onNodeClick, pushHistory]);

  // keyboard delete/backspace to remove selected and ctrl/cmd+z to undo, ctrl/cmd+y to redo
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Delete' || ev.key === 'Backspace') {
        deleteSelected();
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') {
        ev.preventDefault();
        undo();
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y') {
        ev.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deleteSelected, undo, redo]);

  const onInit = (rfi: ReactFlowInstance | null) => setReactFlowInstance(rfi);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    // record history when nodes are removed or reset
    const shouldRecord = changes.some((c: NodeChange) => ((c as { type?: string }).type === 'remove' || (c as { type?: string }).type === 'reset'));
    if (shouldRecord) pushHistory();
    setNodes((nds) => applyNodeChanges(changes, nds));
  }, [pushHistory]);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    const shouldRecord = changes.some((c: EdgeChange) => ((c as { type?: string }).type === 'remove' || (c as { type?: string }).type === 'reset'));
    if (shouldRecord) pushHistory();
    setEdges((eds) => applyEdgeChanges(changes, eds));
  }, [pushHistory]);

  const onConnect = useCallback((params: Connection) => {
    pushHistory();
    setEdges((eds) => addEdge(params, eds));
  }, [pushHistory]);

  // 初始化干净的formData - 根据schema属性创建
  const initializeFormData = (schema: JsonSchema | undefined): Record<string, unknown> => {
    const formData: Record<string, unknown> = {};
    if (schema && schema.properties) {
      Object.keys(schema.properties).forEach((key) => {
        const fieldSchema = schema.properties![key];
        // 根据字段类型初始化默认值
        switch (fieldSchema.type) {
          case 'boolean':
            formData[key] = false;
            break;
          case 'number':
          case 'integer':
            formData[key] = undefined;
            break;
          case 'array':
            formData[key] = [];
            break;
          case 'string':
          default:
            formData[key] = '';
            break;
        }
      });
    }
    return formData;
  };

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!reactFlowBounds || !reactFlowInstance) return;
      const data = event.dataTransfer.getData('application/reactflow');
      if (!data) return;
      type Tool = { type: string; label?: string };
      const tool = JSON.parse(data) as Tool;
      const position = reactFlowInstance.project({ x: event.clientX - reactFlowBounds.left, y: event.clientY - reactFlowBounds.top });
      pushHistory();
      const nodeSchema = defaultSchemas[tool.type] || { properties: {} };
      const newNode: Node<NodeData> = {
        id: getId(),
        type: 'custom',
        position,
        data: { 
          label: tool.label || tool.type, 
          type: tool.type, 
          schema: nodeSchema,
          formData: initializeFormData(nodeSchema),
          onDelete: (id: string) => {
            // will be replaced by actual removeNode via closure below
          } 
        },
      };
      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, pushHistory]
  );

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  // remove a node by id
  const removeNode = useCallback((nodeId: string) => {
    pushHistory();
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    if (onNodeClick) onNodeClick(null);
  }, [onNodeClick, pushHistory]);

  // attach removeNode callback to nodes' data when nodes change (so delete button works)
  useEffect(() => {
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, onDelete: removeNode } })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [removeNode]);

  return (
    <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
      <div style={{ position: 'absolute', right: 12, bottom: 12, zIndex: 6, display: 'flex', gap: 8 }}>
        <Button shape="circle" icon={<UndoOutlined />} onClick={undo} />
        <Button shape="circle" icon={<RedoOutlined />} onClick={redo} />
        <Button danger shape="circle" icon={<DeleteOutlined />} onClick={deleteSelected} />
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onInit={onInit}
        onNodesChange={onNodesChange as OnNodesChange}
        onEdgesChange={onEdgesChange as OnEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        fitView
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
        onNodeClick={(e, node) => onNodeClick && onNodeClick(node)}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
});

WorkflowCanvas.displayName = 'WorkflowCanvas';

export default WorkflowCanvas;
