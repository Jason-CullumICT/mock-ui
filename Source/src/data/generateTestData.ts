// Verifies: FR-004 -- Test data generator
// NOTE: This file is owned by frontend-coder-1. This is a stub matching the API contract.
// Coder-1's version will replace this at merge time.

import type { User, Door, Controller, Policy, ClearanceLevel } from '../types';

const FIRST_NAMES = ['James', 'Sarah', 'Michael', 'Emily', 'David', 'Jessica', 'Robert', 'Ashley', 'William', 'Amanda', 'Richard', 'Stephanie', 'Joseph', 'Nicole', 'Thomas', 'Elizabeth', 'Charles', 'Jennifer', 'Christopher', 'Melissa', 'Daniel', 'Rebecca', 'Matthew', 'Laura', 'Anthony', 'Megan', 'Mark', 'Rachel', 'Steven', 'Samantha'];
const LAST_NAMES = ['Chen', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker', 'Young', 'King', 'Wright', 'Hill', 'Scott'];
const DEPARTMENTS = ['Engineering', 'Security', 'Operations', 'Executive'] as const;
const ROLES: Record<string, string[]> = {
  Engineering: ['Software Engineer', 'Senior Engineer', 'Tech Lead', 'DevOps Engineer', 'QA Engineer'],
  Security: ['Security Analyst', 'Security Engineer', 'CISO', 'Penetration Tester'],
  Operations: ['Operations Manager', 'Facilities Coordinator', 'IT Admin', 'System Administrator'],
  Executive: ['CEO', 'CTO', 'VP Engineering', 'Director of Operations'],
};

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getClearance(index: number): ClearanceLevel {
  if (index < 12) return 'Unclassified';
  if (index < 21) return 'Confidential';
  if (index < 27) return 'Secret';
  return 'TopSecret';
}

export function generateTestData() {
  const users: User[] = FIRST_NAMES.map((first, i) => {
    const last = LAST_NAMES[i];
    const dept = DEPARTMENTS[i % 4];
    const clearance = getClearance(i);
    const custom: Record<string, string> = {};
    if (i % 5 === 0) custom['project'] = pickRandom(['Phoenix', 'Atlas', 'Titan']);
    if (i % 7 === 0) custom['shift'] = pickRandom(['day', 'night', 'swing']);
    return {
      id: crypto.randomUUID(),
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@company.com`,
      department: dept,
      role: pickRandom(ROLES[dept]),
      clearanceLevel: clearance,
      customAttributes: custom,
      createdAt: new Date().toISOString(),
    };
  });

  const controllers: Controller[] = [
    { id: crypto.randomUUID(), name: 'Main Building Controller', location: 'Building 1, Floor 1', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Lab Wing Controller', location: 'Building 2, Floor 1', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Executive Wing Controller', location: 'Building 1, Floor 5', createdAt: new Date().toISOString() },
  ];

  const doorDefs = [
    { name: 'Main Lobby', location: 'Building 1, Floor 1', ci: 0 },
    { name: 'Engineering Office A', location: 'Building 1, Floor 2', ci: 0 },
    { name: 'Engineering Office B', location: 'Building 1, Floor 2', ci: 0 },
    { name: 'Server Room A', location: 'Building 1, Basement', ci: 0 },
    { name: 'Server Room B', location: 'Building 1, Basement', ci: 0 },
    { name: 'Research Lab 1', location: 'Building 2, Floor 1', ci: 1 },
    { name: 'Research Lab 2', location: 'Building 2, Floor 1', ci: 1 },
    { name: 'Secure Lab', location: 'Building 2, Floor 2', ci: 1 },
    { name: 'Operations Center', location: 'Building 1, Floor 3', ci: 0 },
    { name: 'Executive Suite', location: 'Building 1, Floor 5', ci: 2 },
    { name: 'Board Room', location: 'Building 1, Floor 5', ci: 2 },
    { name: 'Classified Archives', location: 'Building 2, Sub-basement', ci: 1 },
  ];

  const doors: Door[] = doorDefs.map(d => ({
    id: crypto.randomUUID(),
    name: d.name,
    location: d.location,
    controllerId: controllers[d.ci].id,
    description: `Access point: ${d.name}`,
    createdAt: new Date().toISOString(),
  }));

  const policies: Policy[] = [
    {
      id: crypto.randomUUID(), name: 'Engineering Access', description: 'Grants access to engineering areas',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.department', operator: '==', value: 'Engineering' }],
      operator: 'AND', doorIds: [doors[1].id, doors[2].id, doors[3].id], createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(), name: 'Confidential Clearance', description: 'Requires at least Confidential clearance',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '>=', value: 'Confidential' }],
      operator: 'AND', doorIds: [doors[3].id, doors[4].id, doors[5].id, doors[6].id], createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(), name: 'Secure Lab Access', description: 'Engineering + Secret clearance required',
      rules: [
        { id: crypto.randomUUID(), attribute: 'user.department', operator: '==', value: 'Engineering' },
        { id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '>=', value: 'Secret' },
      ],
      operator: 'AND', doorIds: [doors[7].id], createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(), name: 'Multi-Department Common', description: 'Access for Eng, Ops, and Security staff',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.department', operator: 'IN', value: ['Engineering', 'Operations', 'Security'] }],
      operator: 'AND', doorIds: [doors[0].id, doors[8].id], createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(), name: 'TopSecret Only', description: 'Restricted to TopSecret clearance holders',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '==', value: 'TopSecret' }],
      operator: 'AND', doorIds: [doors[9].id, doors[10].id, doors[11].id], createdAt: new Date().toISOString(),
    },
  ];

  return { users, doors, controllers, policies };
}

export function loadTestData(): void {
  const data = generateTestData();
  sessionStorage.setItem('abac_users', JSON.stringify(data.users));
  sessionStorage.setItem('abac_doors', JSON.stringify(data.doors));
  sessionStorage.setItem('abac_controllers', JSON.stringify(data.controllers));
  sessionStorage.setItem('abac_policies', JSON.stringify(data.policies));
  sessionStorage.removeItem('abac_test_results');
}
