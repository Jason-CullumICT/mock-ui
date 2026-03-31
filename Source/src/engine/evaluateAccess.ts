// Verifies: FR-003 -- Policy evaluation engine
// Owner: frontend-coder-1
//
// Pure function: evaluateAccess(user, door, policies[]) returns AccessResult
// with full per-policy, per-rule breakdown including human-readable reasons.

import type { User, Door, Policy, AccessResult, PolicyResult, RuleResult, RuleOperator, ClearanceLevel } from '../types';
import { CLEARANCE_ORDER } from '../types';
import { log } from '../utils/logger';

// Verifies: FR-003 -- Attribute resolution including custom attributes
function resolveAttribute(user: User, attribute: string): string | undefined {
  // Handle custom attributes: user.customAttributes.<key>
  if (attribute.startsWith('user.customAttributes.')) {
    const key = attribute.slice('user.customAttributes.'.length);
    return user.customAttributes[key];
  }

  // Handle standard user fields: user.<field>
  const field = attribute.replace('user.', '');
  switch (field) {
    case 'name': return user.name;
    case 'email': return user.email;
    case 'department': return user.department;
    case 'role': return user.role;
    case 'clearanceLevel': return user.clearanceLevel;
    default: return undefined;
  }
}

function isClearanceAttribute(attribute: string): boolean {
  return attribute === 'user.clearanceLevel';
}

function isClearanceLevel(value: string): value is ClearanceLevel {
  return value in CLEARANCE_ORDER;
}

// Verifies: FR-003 -- Rule evaluation with all operator types
function evaluateRule(user: User, rule: { attribute: string; operator: RuleOperator; value: string | string[] }): RuleResult {
  const actualValue = resolveAttribute(user, rule.attribute);
  let passed = false;
  let reason = '';

  switch (rule.operator) {
    case '==':
      passed = actualValue === rule.value;
      reason = passed
        ? `${rule.attribute} equals "${rule.value}"`
        : `${rule.attribute} is "${actualValue ?? 'undefined'}", expected "${rule.value}"`;
      break;

    case '!=':
      passed = actualValue !== rule.value;
      reason = passed
        ? `${rule.attribute} ("${actualValue ?? 'undefined'}") does not equal "${rule.value}"`
        : `${rule.attribute} is "${actualValue}", should not equal "${rule.value}"`;
      break;

    // Verifies: FR-003 -- Clearance hierarchy comparison for >= and <=
    case '>=': {
      if (isClearanceAttribute(rule.attribute) && typeof rule.value === 'string' && isClearanceLevel(rule.value)) {
        const actualLevel = CLEARANCE_ORDER[actualValue as ClearanceLevel] ?? -1;
        const requiredLevel = CLEARANCE_ORDER[rule.value];
        passed = actualLevel >= requiredLevel;
        reason = passed
          ? `Clearance ${actualValue} (${actualLevel}) >= ${rule.value} (${requiredLevel})`
          : `Clearance ${actualValue} (${actualLevel}) is below required ${rule.value} (${requiredLevel})`;
      } else {
        passed = (actualValue ?? '') >= (rule.value as string);
        reason = passed
          ? `${rule.attribute} "${actualValue}" >= "${rule.value}"`
          : `${rule.attribute} "${actualValue}" < "${rule.value}"`;
      }
      break;
    }

    case '<=': {
      if (isClearanceAttribute(rule.attribute) && typeof rule.value === 'string' && isClearanceLevel(rule.value)) {
        const actualLevel = CLEARANCE_ORDER[actualValue as ClearanceLevel] ?? -1;
        const requiredLevel = CLEARANCE_ORDER[rule.value];
        passed = actualLevel <= requiredLevel;
        reason = passed
          ? `Clearance ${actualValue} (${actualLevel}) <= ${rule.value} (${requiredLevel})`
          : `Clearance ${actualValue} (${actualLevel}) exceeds maximum ${rule.value} (${requiredLevel})`;
      } else {
        passed = (actualValue ?? '') <= (rule.value as string);
        reason = passed
          ? `${rule.attribute} "${actualValue}" <= "${rule.value}"`
          : `${rule.attribute} "${actualValue}" > "${rule.value}"`;
      }
      break;
    }

    // Verifies: FR-003 -- IN operator for multi-value matching
    case 'IN': {
      const arr = Array.isArray(rule.value) ? rule.value : [rule.value];
      passed = actualValue !== undefined && arr.includes(actualValue);
      reason = passed
        ? `${rule.attribute} "${actualValue}" is in [${arr.join(', ')}]`
        : `${rule.attribute} "${actualValue ?? 'undefined'}" is not in [${arr.join(', ')}]`;
      break;
    }

    // Verifies: FR-003 -- NOT IN operator
    case 'NOT IN': {
      const arr = Array.isArray(rule.value) ? rule.value : [rule.value];
      passed = actualValue === undefined || !arr.includes(actualValue);
      reason = passed
        ? `${rule.attribute} "${actualValue ?? 'undefined'}" is not in [${arr.join(', ')}]`
        : `${rule.attribute} "${actualValue}" is in [${arr.join(', ')}]`;
      break;
    }

    default:
      reason = `Unknown operator: ${rule.operator}`;
  }

  return {
    attribute: rule.attribute,
    operator: rule.operator,
    value: rule.value,
    actualValue,
    passed,
    reason,
  };
}

// Verifies: FR-003 -- Main evaluation function
// Algorithm:
// 1. Filter policies to those assigned to the given door
// 2. Evaluate each policy's rules against the user (AND/OR logic)
// 3. Access granted if ANY applicable policy passes
// 4. Return full breakdown with per-policy and per-rule results
export function evaluateAccess(user: User, door: Door, policies: Policy[]): AccessResult {
  const applicablePolicies = policies.filter(p => p.doorIds.includes(door.id));

  let granted = false;
  let matchedPolicy: string | null = null;
  const policyResults: PolicyResult[] = [];

  for (const policy of applicablePolicies) {
    const ruleResults: RuleResult[] = policy.rules.map(rule => evaluateRule(user, rule));

    // Verifies: FR-003 -- AND = all rules must pass, OR = any rule must pass
    // Edge case: policy with no rules - AND with 0 rules = vacuously true, OR with 0 rules = false
    let passed: boolean;
    if (ruleResults.length === 0) {
      passed = policy.operator === 'AND';
    } else {
      passed = policy.operator === 'AND'
        ? ruleResults.every(r => r.passed)
        : ruleResults.some(r => r.passed);
    }

    policyResults.push({
      policyId: policy.id,
      policyName: policy.name,
      passed,
      ruleResults,
    });

    // Verifies: FR-003 -- Multiple policies on a door: access granted if ANY passes
    if (passed && !granted) {
      granted = true;
      matchedPolicy = policy.id;
    }
  }

  log.info('engine.evaluateAccess', {
    userId: user.id,
    doorId: door.id,
    applicablePolicies: applicablePolicies.length,
    granted,
    matchedPolicy,
  });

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
