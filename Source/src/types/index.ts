// Verifies: FR-001 -- Type definitions for all entities
// NOTE: This file is owned by frontend-coder-1. This is a stub matching the API contract
// so that coder-2's code compiles. Coder-1's version will replace this at merge time.

export type ClearanceLevel = 'Unclassified' | 'Confidential' | 'Secret' | 'TopSecret';

export const CLEARANCE_ORDER: Record<ClearanceLevel, number> = {
  Unclassified: 0,
  Confidential: 1,
  Secret: 2,
  TopSecret: 3,
};

export type RuleOperator = '==' | '!=' | '>=' | '<=' | 'IN' | 'NOT IN';

export const DEPARTMENTS = ['Engineering', 'Security', 'Operations', 'Executive'] as const;

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  clearanceLevel: ClearanceLevel;
  customAttributes: Record<string, string>;
  createdAt: string;
}

export interface Door {
  id: string;
  name: string;
  location: string;
  controllerId: string;
  description: string;
  createdAt: string;
}

export interface Controller {
  id: string;
  name: string;
  location: string;
  createdAt: string;
}

export interface Rule {
  id: string;
  attribute: string;
  operator: RuleOperator;
  value: string | string[];
}

export interface Policy {
  id: string;
  name: string;
  description: string;
  rules: Rule[];
  operator: 'AND' | 'OR';
  doorIds: string[];
  createdAt: string;
}

export interface RuleResult {
  attribute: string;
  operator: RuleOperator;
  value: string | string[];
  actualValue: string | undefined;
  passed: boolean;
  reason: string;
}

export interface PolicyResult {
  policyId: string;
  policyName: string;
  passed: boolean;
  ruleResults: RuleResult[];
}

export interface AccessResult {
  id: string;
  userId: string;
  doorId: string;
  granted: boolean;
  matchedPolicy: string | null;
  policyResults: PolicyResult[];
  testedAt: string;
}
