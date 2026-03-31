// Verifies: FR-010 -- RuleBuilder for adding/removing attribute rules
import { Plus, Trash2 } from 'lucide-react';
import type { Rule, RuleOperator } from '../../types';

const ATTRIBUTE_OPTIONS = [
  { value: 'user.department', label: 'Department' },
  { value: 'user.clearanceLevel', label: 'Clearance Level' },
  { value: 'user.role', label: 'Role' },
  { value: 'user.name', label: 'Name' },
  { value: 'user.email', label: 'Email' },
];

const OPERATORS: { value: RuleOperator; label: string }[] = [
  { value: '==', label: '==' },
  { value: '!=', label: '!=' },
  { value: '>=', label: '>=' },
  { value: '<=', label: '<=' },
  { value: 'IN', label: 'IN' },
  { value: 'NOT IN', label: 'NOT IN' },
];

interface Props {
  rules: Rule[];
  onChange: (rules: Rule[]) => void;
}

export default function RuleBuilder({ rules, onChange }: Props) {
  const addRule = () => {
    onChange([
      ...rules,
      {
        id: crypto.randomUUID(),
        attribute: 'user.department',
        operator: '==',
        value: '',
      },
    ]);
  };

  const removeRule = (id: string) => {
    onChange(rules.filter(r => r.id !== id));
  };

  const updateRule = (id: string, updates: Partial<Rule>) => {
    onChange(rules.map(r => (r.id === id ? { ...r, ...updates } : r)));
  };

  const handleValueChange = (id: string, operator: RuleOperator, rawValue: string) => {
    if (operator === 'IN' || operator === 'NOT IN') {
      updateRule(id, { value: rawValue.split(',').map(s => s.trim()).filter(Boolean) });
    } else {
      updateRule(id, { value: rawValue });
    }
  };

  const handleOperatorChange = (id: string, newOp: RuleOperator) => {
    const rule = rules.find(r => r.id === id);
    if (!rule) return;
    // Convert value format when switching between array/string operators
    if ((newOp === 'IN' || newOp === 'NOT IN') && typeof rule.value === 'string') {
      updateRule(id, { operator: newOp, value: rule.value ? [rule.value] : [] });
    } else if (newOp !== 'IN' && newOp !== 'NOT IN' && Array.isArray(rule.value)) {
      updateRule(id, { operator: newOp, value: rule.value[0] ?? '' });
    } else {
      updateRule(id, { operator: newOp });
    }
  };

  const getDisplayValue = (rule: Rule): string => {
    if (Array.isArray(rule.value)) return rule.value.join(', ');
    return rule.value as string;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-medium text-slate-300">Rules</label>
        <button
          type="button"
          onClick={addRule}
          className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
        >
          <Plus className="w-3 h-3" /> Add Rule
        </button>
      </div>

      {rules.length === 0 && (
        <p className="text-sm text-slate-500 italic">No rules defined. Add at least one rule.</p>
      )}

      <div className="space-y-3">
        {rules.map((rule, idx) => (
          <div key={rule.id} className="flex items-start gap-2 p-3 bg-slate-700/50 rounded-lg">
            <span className="text-xs text-slate-500 mt-2 w-6">{idx + 1}.</span>

            <div className="flex-1 grid grid-cols-3 gap-2">
              {/* Attribute */}
              <div>
                <select
                  value={ATTRIBUTE_OPTIONS.some(o => o.value === rule.attribute) ? rule.attribute : '__custom__'}
                  onChange={e => {
                    if (e.target.value === '__custom__') return;
                    updateRule(rule.id, { attribute: e.target.value });
                  }}
                  className="w-full px-2 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {ATTRIBUTE_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                  <option value="__custom__">Custom...</option>
                </select>
                {!ATTRIBUTE_OPTIONS.some(o => o.value === rule.attribute) && (
                  <input
                    type="text"
                    value={rule.attribute}
                    onChange={e => updateRule(rule.id, { attribute: e.target.value })}
                    placeholder="user.customAttributes.key"
                    className="w-full mt-1 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                )}
              </div>

              {/* Operator */}
              <select
                value={rule.operator}
                onChange={e => handleOperatorChange(rule.id, e.target.value as RuleOperator)}
                className="px-2 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              >
                {OPERATORS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>

              {/* Value */}
              <input
                type="text"
                value={getDisplayValue(rule)}
                onChange={e => handleValueChange(rule.id, rule.operator, e.target.value)}
                placeholder={rule.operator === 'IN' || rule.operator === 'NOT IN' ? 'val1, val2, ...' : 'value'}
                className="px-2 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="button"
              onClick={() => removeRule(rule.id)}
              className="p-1.5 text-slate-400 hover:text-red-400 mt-0.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
