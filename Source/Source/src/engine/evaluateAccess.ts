// Verifies: FR-003 — Policy evaluation engine
import type { User, Door, Policy, AccessResult, PolicyResult, RuleResult, ClearanceLevel, Rule } from '../types/index.ts';
import { CLEARANCE_ORDER } from '../types/index.ts';

function resolveAttribute(user: User, attribute: string): string | undefined {
  // Verifies: FR-003 — Attribute resolution including customAttributes
  if (attribute.startsWith('user.customAttributes.')) {
    const key = attribute.slice('user.customAttributes.'.length);
    return user.customAttributes[key];
  }

  const fieldMap: Record<string, string | undefined> = {
    'user.name': user.name,
    'user.email': user.email,
    'user.department': user.department,
    'user.role': user.role,
    'user.clearanceLevel': user.clearanceLevel,
  };

  return fieldMap[attribute];
}

function isClearanceAttribute(attribute: string): boolean {
  return attribute === 'user.clearanceLevel';
}

function getClearanceValue(level: string): number | undefined {
  return CLEARANCE_ORDER[level as ClearanceLevel];
}

// Verifies: FR-003 — Rule evaluation with all operator types
function evaluateRule(user: User, rule: Rule): RuleResult {
  const actualValue = resolveAttribute(user, rule.attribute);
  const { attribute, operator, value } = rule;

  if (actualValue === undefined) {
    return {
      attribute, operator, value, actualValue,
      passed: false,
      reason: `Attribute "${attribute}" is not defined on user "${user.name}"`,
    };
  }

  let passed = false;
  let reason = '';

  switch (operator) {
    case '==':
      passed = actualValue === value;
      reason = passed
        ? `"${actualValue}" equals "${value}"`
        : `"${actualValue}" does not equal "${value}"`;
      break;

    case '!=':
      passed = actualValue !== value;
      reason = passed
        ? `"${actualValue}" does not equal "${value}"`
        : `"${actualValue}" equals "${value}"`;
      break;

    case '>=': {
      // Verifies: FR-003 — Clearance hierarchy comparison
      if (isClearanceAttribute(attribute)) {
        const actualLevel = getClearanceValue(actualValue);
        const requiredLevel = getClearanceValue(value as string);
        if (actualLevel !== undefined && requiredLevel !== undefined) {
          passed = actualLevel >= requiredLevel;
          reason = passed
            ? `Clearance "${actualValue}" (${actualLevel}) >= "${value}" (${requiredLevel})`
            : `Clearance "${actualValue}" (${actualLevel}) < "${value}" (${requiredLevel})`;
        } else {
          passed = false;
          reason = `Invalid clearance level comparison: "${actualValue}" >= "${value}"`;
        }
      } else {
        passed = actualValue >= (value as string);
        reason = passed
          ? `"${actualValue}" >= "${value}"`
          : `"${actualValue}" < "${value}"`;
      }
      break;
    }

    case '<=': {
      if (isClearanceAttribute(attribute)) {
        const actualLevel = getClearanceValue(actualValue);
        const requiredLevel = getClearanceValue(value as string);
        if (actualLevel !== undefined && requiredLevel !== undefined) {
          passed = actualLevel <= requiredLevel;
          reason = passed
            ? `Clearance "${actualValue}" (${actualLevel}) <= "${value}" (${requiredLevel})`
            : `Clearance "${actualValue}" (${actualLevel}) > "${value}" (${requiredLevel})`;
        } else {
          passed = false;
          reason = `Invalid clearance level comparison: "${actualValue}" <= "${value}"`;
        }
      } else {
        passed = actualValue <= (value as string);
        reason = passed
          ? `"${actualValue}" <= "${value}"`
          : `"${actualValue}" > "${value}"`;
      }
      break;
    }

    case 'IN': {
      const values = Array.isArray(value) ? value : [value];
      passed = values.includes(actualValue);
      reason = passed
        ? `"${actualValue}" is in [${values.join(', ')}]`
        : `"${actualValue}" is not in [${values.join(', ')}]`;
      break;
    }

    case 'NOT IN': {
      const values = Array.isArray(value) ? value : [value];
      passed = !values.includes(actualValue);
      reason = passed
        ? `"${actualValue}" is not in [${values.join(', ')}]`
        : `"${actualValue}" is in [${values.join(', ')}]`;
      break;
    }
  }

  return { attribute, operator, value, actualValue, passed, reason };
}

// Verifies: FR-003 — evaluateAccess pure function with AND/OR logic
export function evaluateAccess(
  user: User,
  door: Door,
  policies: Policy[]
): AccessResult {
  const applicablePolicies = policies.filter(p => p.doorIds.includes(door.id));

  const policyResults: PolicyResult[] = applicablePolicies.map(policy => {
    const ruleResults = policy.rules.map(rule => evaluateRule(user, rule));

    const passed = policy.operator === 'AND'
      ? ruleResults.every(r => r.passed)
      : ruleResults.some(r => r.passed);

    return {
      policyId: policy.id,
      policyName: policy.name,
      passed,
      ruleResults,
    };
  });

  const matchedPolicyResult = policyResults.find(pr => pr.passed);
  const granted = matchedPolicyResult !== undefined;

  return {
    id: crypto.randomUUID(),
    userId: user.id,
    doorId: door.id,
    granted,
    matchedPolicy: matchedPolicyResult?.policyId ?? null,
    policyResults,
    testedAt: new Date().toISOString(),
  };
}
