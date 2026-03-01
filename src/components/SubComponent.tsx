import { Card } from 'antd';
import DynamicForm, { JsonSchema } from './DynamicForm';
import '../styles/SubComponent.scss';

interface SubComponentProps {
  title: string;
  schema: JsonSchema;
  data: Record<string, unknown>;
  onChange: (newData: Record<string, unknown>) => void;
}

/**
 * 子组件：动态表单容器
 * @param {string} title - 卡片标题
 * @param {Object} schema - JSON Schema定义
 * @param {Object} data - 表单数据
 * @param {function} onChange - 表单数据变化的回调函数
 */
const SubComponent: React.FC<SubComponentProps> = ({ title, schema, data, onChange }) => (
  <div className="sub-component">
    <Card title={title}>
      <DynamicForm
        schema={schema}
        data={data}
        onChange={onChange}
      />
    </Card>
  </div>
);

// PropTypes removed – using TypeScript for validation

export default SubComponent;