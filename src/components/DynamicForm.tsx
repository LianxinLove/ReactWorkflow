import { useState, useEffect } from 'react';
import { Card, Input, Select, Checkbox, DatePicker, InputNumber, Switch } from 'antd';
import dayjs from 'dayjs';
import '../styles/DynamicForm.scss';

// 简化的 JSON Schema 类型定义，覆盖本项目所需字段
export type JsonSchemaProperty = {
  type?: string;
  title?: string;
  description?: string;
  enum?: string[];
  format?: string;
  minimum?: number;
  maximum?: number;
  items?: { enum?: string[] } | unknown;
};

export type JsonSchema = {
  type?: string;
  properties?: Record<string, JsonSchemaProperty>;
  required?: string[];
};

interface DynamicFormProps {
  schema: JsonSchema;
  data?: Record<string, unknown>;
  onChange: (newData: Record<string, unknown>) => void;
}

/**
 * 动态表单组件
 * 根据JSON Schema生成表单字段
 * @param {Object} schema - JSON Schema定义
 * @param {Object} data - 表单数据
 * @param {function} onChange - 数据变化回调
 */
const DynamicForm: React.FC<DynamicFormProps> = ({ schema, data, onChange }) => {
  const [formData, setFormData] = useState<Record<string, unknown>>(data || {});

  // 同步外部data变化（当切换节点时）
  useEffect(() => {
    setFormData(data || {});
  }, [data]);

  /**
   * 处理字段值变化
   * @param {string} field - 字段名
   * @param {string|number|boolean|string[]|null|undefined} value - 新值
   */
  const handleFieldChange = (field: string, value: string | number | boolean | string[] | null | undefined) => {
    const newData: Record<string, unknown> = { ...formData, [field]: value };
    setFormData(newData);
    onChange(newData);
  };

  /**
   * 渲染单个表单字段
   * @param {string} fieldName - 字段名
   * @param {Object} fieldSchema - 字段schema
   */
  const renderField = (fieldName: string, fieldSchema: JsonSchemaProperty) => {
    const { type, title, description, enum: enumValues, format, minimum, maximum } = fieldSchema;
    const value = formData[fieldName] as string | number | boolean | string[] | null | undefined;

    switch (type) {
      case 'string':
        if (format === 'date') {
          return (
            <DatePicker
              value={value && typeof value !== 'boolean' && !Array.isArray(value) ? dayjs(value as string) : null}
              onChange={(date) => handleFieldChange(fieldName, date ? date.format('YYYY-MM-DD') : null)}
              placeholder={description || `请输入${title}`}
              style={{ width: '100%' }}
            />
          );
        }
        if (enumValues) {
          return (
            <Select
              value={value as string}
              onChange={(val) => handleFieldChange(fieldName, val)}
              placeholder={description || `请选择${title}`}
              style={{ width: '100%' }}
            >
              {enumValues.map((option: string) => (
                <Select.Option key={option} value={option}>
                  {option}
                </Select.Option>
              ))}
            </Select>
          );
        }
        return (
          <Input
            value={(value as string) || ''}
            onChange={(e) => handleFieldChange(fieldName, e.target.value)}
            placeholder={description || `请输入${title}`}
          />
        );

      case 'number':
      case 'integer':
        return (
          <InputNumber
            value={value as number | undefined}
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
            checked={Boolean(value)}
            onChange={(checked) => handleFieldChange(fieldName, checked)}
          />
        );

      case 'array':
        if (fieldSchema.items && (fieldSchema.items as any).enum) {
          const opts = (fieldSchema.items as any).enum as string[];
          return (
            <Checkbox.Group
              options={opts}
              value={(value as string[]) || []}
              onChange={(checkedValues) => handleFieldChange(fieldName, checkedValues)}
            />
          );
        }
        return <div>不支持的数组类型</div>;

      default:
        return (
          <Input
            value={(value as string) || ''}
            onChange={(e) => handleFieldChange(fieldName, e.target.value)}
            placeholder={description || `请输入${title}`}
          />
        );
    }
  };

  // 渲染所有字段
  const fields = Object.keys(schema.properties || {} as Record<string, JsonSchemaProperty>);

  return (
    <div className="dynamic-form">
      {fields.map(fieldName => {
        const fieldSchema = (schema.properties! as Record<string, JsonSchemaProperty>)[fieldName];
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

// PropTypes removed; using TypeScript interfaces instead

export default DynamicForm;