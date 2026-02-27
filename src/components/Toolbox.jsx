import React from 'react';
import '../styles/Toolbox.scss';

const tools = [
  { type: 'input', label: 'Input' },
  { type: 'transform', label: 'Transform' },
  { type: 'output', label: 'Output' },
];

const onDragStart = (event, tool) => {
  event.dataTransfer.setData('application/reactflow', JSON.stringify(tool));
  event.dataTransfer.effectAllowed = 'move';
};

const Toolbox = () => {
  return (
    <div className="toolbox">
      <h3>工具箱</h3>
      <div className="toolbox-items">
        {tools.map((t) => (
          <div
            key={t.type}
            className="toolbox-item"
            draggable
            onDragStart={(e) => onDragStart(e, t)}
          >
            {t.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Toolbox;
