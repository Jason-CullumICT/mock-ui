// Verifies: FR-003 -- Policy evaluation engine
// NOTE: This file is owned by frontend-coder-1. This is a stub matching the API contract.
// Coder-1's version will replace this at merge time.

import type { User, Door, Policy, AccessResult, PolicyResult, RuleResult } from '../types';
import { CLEARANCE_ORDER } from '../types';
import type { ClearanceLevel } from '../types';

function resolveAttribute(user: User, attribute: string): string | undefined {
  if (attribute.startsWith('user.customAttributes.')) {
    const key = attribute.slice('user.customAttributes.'.length);
    return user.customAttributes[key];
  }
  const field = attribute.replace('user.', '') as keyof User;
  const val = user[field];
  return typeof val === 'string' ? val : undefined;
}

function isClearanceAttribute(attribute: string): boolean {
  return attribute === 'user.clearanceLevel';
}

function evaluateRule(
  user: User,
  rule: { attribute: string; operator: string; value: string | string[] }
): RuleResult {
  const actualValue = resolveAttribute(user, rule.attribute);
  let passed = false;
  let reason = '';

  switch (rule.operator) {
    case '==':
      passed = actualValue === rule.value;
      reason = passed
        ? `${rule.attribute} equals "${rule.value}"`
        : `${rule.attribute} is "${actualValue}", expected "${rule.value}"`;
      break;
    case '!=':
      passed = actualValue !== rule.value;
      reason = passed
        ? `${rule.attribute} is not "${rule.value}"`
        : `${rule.attribute} is "${actualValue}", should not equal "${rule.value}"`;
      break;
    case '>=': {
      if (isClearanceAttribute(rule.attribute)) {
        const actual = CLEARANCE_ORDER[actualValue as ClearanceLevel] ?? -1;
        const required = CLEARANCE_ORDER[rule.value as ClearanceLevel] ?? -1;
        passed = actual >= required;
        reason = passed
          ? `Clearance ${actualValue} >= ${rule.value}`
          : `Clearance ${actualValue} < ${rule.value}`;
      } else {
        passed = (actualValue ?? '') >= (rule.value as string);
        reason = passed ? `${rule.attribute} >= "${rule.value}"` : `${rule.attribute} < "${rule.value}"`;
      }
      break;
    }
    case '<=': {
      if (isClearanceAttribute(rule.attribute)) {
        const actual = CLEARANCE_ORDER[actualValue as ClearanceLevel] ?? -1;
        const required = CLEARANCE_ORDER[rule.value as ClearanceLevel] ?? -1;
        passed = actual <= required;
        reason = passed
          ? `Clearance ${actualValue} <= ${rule.value}`
          : `Clearance ${actualValue} > ${rule.value}`;
      } else {
        passed = (actualValue ?? '') <= (rule.value as string);
        reason = passed ? `${rule.attribute} <= "${rule.value}"` : `${rule.attribute} > "${rule.value}"`;
      }
      break;
    }
    case 'IN': {
      const arr = Array.isArray(rule.value) ? rule.value : [rule.value];
      passed = actualValue !== undefined && arr.includes(actualValue);
      reason = passed
        ? `${rule.attribute} "${actualValue}" is in [${arr.join(', ')}]`
        : `${rule.attribute} "${actualValue}" is not in [${arr.join(', ')}]`;
      break;
    }
    case 'NOT IN': {
      const arr = Array.isArray(rule.value) ? rule.value : [rule.value];
      passed = actualValue === undefined || !arr.includes(actualValue);
      reason = passed
        ? `${rule.attribute} "${actualValue}" is not in [${arr.join(', ')}]`
        : `${rule.attribute} "${actualValue}" is in [${arr.join(', ')}]`;
      break;
    }
    default:
      reason = `Unknown operator: ${rule.operator}`;
  }

  return {
    attribute: rule.attribute,
    operator: rule.operator as RuleResult['operator'],
    value: rule.value,
    actualValue,
    passed,
    reason,
  };
}

export function evaluateAccess(user: User, door: Door, policies: Policy[]): AccessResult {
  const applicablePolicies = policies.filter(p => p.doorIds.includes(door.id));
  let granted = false;
  let matchedPolicy: string | null = null;
  const policyResults: PolicyResult[] = [];

  for (const policy of applicablePolicies) {
    const ruleResults: RuleResult[] = policy.rules.map(rule => evaluateRule(user, rule));
    const passed = policy.operator === 'AND'
      ? ruleResults.every(r => r.passed)
      : ruleResults.some(r => r.passed);

    policyResults.push({
      policyId: policy.id,
      policyName: policy.name,
      passed,
      ruleResults,
    });

    if (passed && !granted) {
      granted = true;
      matchedPolicy = policy.id;
    }
  }

  return {
    id: crypto.randomUUID(),
    userId: user.id,
    doorId: door.id,
    granted,
    matchedPolicy,
    policyResults,
    testedAt: new Date().toISOString(),
  };
}
