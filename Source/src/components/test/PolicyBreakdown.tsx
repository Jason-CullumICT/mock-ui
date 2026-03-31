// Verifies: FR-011
import { CheckCircle, XCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { AccessResult, PolicyResult, RuleResult } from '../../types';

function RuleResultRow({ rule }: { rule: RuleResult }) {
  return (
    <div
      className={`flex items-start gap-3 p-2 rounded text-sm ${
        rule.passed ? 'bg-green-900/20' : 'bg-red-900/20'
      }`}
    >
      {rule.passed ? (
        <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
      ) : (
        <XCircle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-slate-200">
          <code className="text-blue-400">{rule.attribute}</code>{' '}
          <span className="text-slate-400">{rule.operator}</span>{' '}
          <code className="text-yellow-400">
            {Array.isArray(rule.value) ? `[${rule.value.join(', ')}]` : rule.value}
          </code>
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          Actual: <code>{rule.actualValue ?? 'undefined'}</code> — {rule.reason}
        </p>
      </div>
    </div>
  );
}

function PolicyResultCard({ policy }: { policy: PolicyResult }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-700/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          {policy.passed ? (
            <CheckCircle className="h-5 w-5 text-green-400" />
          ) : (
            <XCircle className="h-5 w-5 text-red-400" />
          )}
          <span className="font-medium text-slate-200">{policy.policyName}</span>
          <span
            className={`text-xs px-2 py-0.5 rounded ${
              policy.passed
                ? 'bg-green-900/40 text-green-400'
                : 'bg-red-900/40 text-red-400'
            }`}
          >
            {policy.passed ? 'PASSED' : 'FAILED'}
          </span>
        </div>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronRight className="h-4 w-4 text-slate-400" />
        )}
      </button>
      {expanded && (
        <div className="p-3 space-y-2 bg-slate-900/30">
          {policy.ruleResults.map((rule, i) => (
            <RuleResultRow key={i} rule={rule} />
          ))}
        </div>
      )}
    </div>
  );
}

interface PolicyBreakdownProps {
  result: AccessResult;
  userName?: string;
  doorName?: string;
}

export function PolicyBreakdown({ result, userName, doorName }: PolicyBreakdownProps) {
  return (
    <div className="space-y-4">
      <div
        className={`p-4 rounded-lg text-center font-bold text-lg ${
          result.granted
            ? 'bg-green-900/30 text-green-400 border border-green-800'
            : 'bg-red-900/30 text-red-400 border border-red-800'
        }`}
      >
        {result.granted ? '✓ ACCESS GRANTED' : '✗ ACCESS DENIED'}
      </div>

      {(userName || doorName) && (
        <div className="text-sm text-slate-400 text-center">
          {userName && <span className="text-slate-200">{userName}</span>}
          {userName && doorName && ' → '}
          {doorName && <span className="text-slate-200">{doorName}</span>}
        </div>
      )}

      {result.policyResults.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">
          No policies are assigned to this door.
        </p>
      ) : (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-slate-400">
            Policy Evaluation ({result.policyResults.length} policies)
          </h4>
          {result.policyResults.map((pr) => (
            <PolicyResultCard key={pr.policyId} policy={pr} />
          ))}
        </div>
      )}
    </div>
  );
}
