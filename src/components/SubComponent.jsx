import { Card } from 'antd';
import PropTypes from 'prop-types';
import DynamicForm from './DynamicForm';
import '../styles/SubComponent.scss';

/**
 * 子组件：动态表单容器
 * @param {string} title - 卡片标题
 * @param {Object} schema - JSON Schema定义
 * @param {Object} data - 表单数据
 * @param {function} onChange - 表单数据变化的回调函数
 */
const SubComponent = ({ title, schema, data, onChange }) => (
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

// PropTypes 验证
SubComponent.propTypes = {
  title: PropTypes.string.isRequired,
  schema: PropTypes.object.isRequired,
  data: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default SubComponent;