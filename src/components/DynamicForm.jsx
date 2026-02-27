import { useState, useEffect } from 'react';
import { Card, Input, Select, Checkbox, Radio, DatePicker, InputNumber, Switch } from 'antd';
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import '../styles/DynamicForm.scss';

/**
 * 动态表单组件
 * 根据JSON Schema生成表单字段
 * @param {Object} schema - JSON Schema定义
 * @param {Object} data - 表单数据
 * @param {function} onChange - 数据变化回调
 */
const DynamicForm = ({ schema, data, onChange }) => {
  const [formData, setFormData] = useState(data || {});

  // 同步外部data变化（当切换节点时）
  useEffect(() => {
    setFormData(data || {});
  }, [data]);

  /**
   * 处理字段值变化
   * @param {string} field - 字段名
   * @param {any} value - 新值
   */
  const handleFieldChange = (field, value) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    onChange(newData);
  };

  /**
   * 渲染单个表单字段
   * @param {string} fieldName - 字段名
   * @param {Object} fieldSchema - 字段schema
   */
  const renderField = (fieldName, fieldSchema) => {
    const { type, title, description, enum: enumValues, format, minimum, maximum } = fieldSchema;
    const value = formData[fieldName];

    switch (type) {
      case 'string':
        if (format === 'date') {
          return (
            <DatePicker
              value={value ? dayjs(value) : null}
              onChange={(date) => handleFieldChange(fieldName, date ? date.format('YYYY-MM-DD') : null)}
              placeholder={description || `请输入${title}`}
              style={{ width: '100%' }}
            />
          );
        }
        if (enumValues) {
          return (
            <Select
              value={value}
              onChange={(val) => handleFieldChange(fieldName, val)}
              placeholder={description || `请选择${title}`}
              style={{ width: '100%' }}
            >
              {enumValues.map(option => (
                <Select.Option key={option} value={option}>
                  {option}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return (
          <Input
            value={value || ''}
            onChange={(e) => handleFieldChange(fieldName, e.target.value)}
            placeholder={description || `请输入${title}`}
          />
        );

      case 'number':
      case 'integer':
        return (
          <InputNumber
            value={value}
            onChange={(val) => handleFieldChange(fieldName, val)}
            min={minimum}
            max={maximum}
            placeholder={description || `请输入${title}`}
            style={{ width: '100%' }}
          />
        );

      case 'boolean':
        return (
          <Switch
            checked={value || false}
            onChange={(checked) => handleFieldChange(fieldName, checked)}
          />
        );

      case 'array':
        if (fieldSchema.items && fieldSchema.items.enum) {
          return (
            <Checkbox.Group
              options={fieldSchema.items.enum}
              value={value || []}
              onChange={(checkedValues) => handleFieldChange(fieldName, checkedValues)}
            />
          );
        }
        return <div>不支持的数组类型</div>;

      default:
        return (
          <Input
            value={value || ''}
            onChange={(e) => handleFieldChange(fieldName, e.target.value)}
            placeholder={description || `请输入${title}`}
          />
        );
    }
  };

  // 渲染所有字段
  const fields = Object.keys(schema.properties || {});

  return (
    <div className="dynamic-form">
      {fields.map(fieldName => {
        const fieldSchema = schema.properties[fieldName];
        return (
          <div key={fieldName} className="form-field">
            <label>
              {fieldSchema.title || fieldName}
              {schema.required && schema.required.includes(fieldName) && (
                <span className="required-mark">*</span>
              )}
            </label>
            {renderField(fieldName, fieldSchema)}
            {fieldSchema.description && (
              <div className="form-description">
                {fieldSchema.description}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

DynamicForm.propTypes = {
  schema: PropTypes.object.isRequired,
  data: PropTypes.object,
  onChange: PropTypes.func.isRequired,
};

export default DynamicForm;