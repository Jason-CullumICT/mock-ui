// Verifies: FR-001 -- Type definitions for all ABAC entities
// Owner: frontend-coder-1

// ===== Enums & Constants =====

export type ClearanceLevel = 'Unclassified' | 'Confidential' | 'Secret' | 'TopSecret';

// Verifies: FR-001 -- Clearance hierarchy for >= and <= comparisons
export const CLEARANCE_ORDER: Record<ClearanceLevel, number> = {
  Unclassified: 0,
  Confidential: 1,
  Secret: 2,
  TopSecret: 3,
};

export type RuleOperator = '==' | '!=' | '>=' | '<=' | 'IN' | 'NOT IN';

export const DEPARTMENTS = ['Engineering', 'Security', 'Operations', 'Executive'] as const;

// ===== Entities =====

// Verifies: FR-001 -- User entity with custom attributes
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

// Verifies: FR-001 -- Door (resource) entity
export interface Door {
  id: string;
  name: string;
  location: string;
  controllerId: string;
  description: string;
  createdAt: string;
}

// Verifies: FR-001 -- Controller entity (manages N doors)
export interface Controller {
  id: string;
  name: string;
  location: string;
  createdAt: string;
}

// Verifies: FR-001 -- Policy rule definition
export interface Rule {
  id: string;
  attribute: string;
  operator: RuleOperator;
  value: string | string[];
}

// Verifies: FR-001 -- Policy entity with rules and door assignments
export interface Policy {
  id: string;
  name: string;
  description: string;
  rules: Rule[];
  operator: 'AND' | 'OR';
  doorIds: string[];
  createdAt: string;
}

// ===== Access Evaluation Results =====

// Verifies: FR-001 -- Per-rule evaluation result
export interface RuleResult {
  attribute: string;
  operator: RuleOperator;
  value: string | string[];
  actualValue: string | undefined;
  passed: boolean;
  reason: string;
}

// Verifies: FR-001 -- Per-policy evaluation result
export interface PolicyResult {
  policyId: string;
  policyName: string;
  passed: boolean;
  ruleResults: RuleResult[];
}

// Verifies: FR-001 -- Full access evaluation result
export interface AccessResult {
  id: string;
  userId: string;
  doorId: string;
  granted: boolean;
  matchedPolicy: string | null;
  policyResults: PolicyResult[];
  testedAt: string;
}

// ===== Utility Types =====

export type CreateUser = Omit<User, 'id' | 'createdAt'>;
export type CreateDoor = Omit<Door, 'id' | 'createdAt'>;
export type CreateController = Omit<Controller, 'id' | 'createdAt'>;
export type CreatePolicy = Omit<Policy, 'id' | 'createdAt'>;
