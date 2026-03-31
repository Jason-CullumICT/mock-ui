// Verifies: FR-004 -- Test data generator with realistic data
// Owner: frontend-coder-1
//
// Generates ~30 users across 4 departments with correct clearance distribution,
// ~12 doors, 3 controllers, and 5 policies of increasing complexity.

import type { User, Door, Controller, Policy, ClearanceLevel } from '../types';
import { log } from '../utils/logger';

// Verifies: FR-004 -- Realistic first/last names (not User1, User2)
const FIRST_NAMES = [
  'James', 'Sarah', 'Michael', 'Emily', 'David', 'Jessica', 'Robert', 'Ashley',
  'William', 'Amanda', 'Richard', 'Stephanie', 'Joseph', 'Nicole', 'Thomas',
  'Elizabeth', 'Charles', 'Jennifer', 'Christopher', 'Melissa', 'Daniel', 'Rebecca',
  'Matthew', 'Laura', 'Anthony', 'Megan', 'Mark', 'Rachel', 'Steven', 'Samantha',
];

const LAST_NAMES = [
  'Chen', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore',
  'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis',
  'Robinson', 'Walker', 'Young', 'King', 'Wright', 'Hill', 'Scott',
];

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

// Verifies: FR-004 -- Clearance distribution: 40% Unclassified, 30% Confidential, 20% Secret, 10% TopSecret
// For 30 users: 12 Unclassified, 9 Confidential, 6 Secret, 3 TopSecret
function getClearance(index: number): ClearanceLevel {
  if (index < 12) return 'Unclassified';
  if (index < 21) return 'Confidential';
  if (index < 27) return 'Secret';
  return 'TopSecret';
}

// Verifies: FR-004 -- Department distribution across users
// Spread users across departments more naturally than strict round-robin
function getDepartment(index: number): string {
  // ~10 Engineering, ~7 Security, ~8 Operations, ~5 Executive
  const deptMap: number[] = [
    0, 1, 2, 0, 3, 0, 1, 2, 0, 2, // 0-9
    1, 0, 3, 2, 0, 1, 2, 0, 3, 0, // 10-19
    2, 1, 0, 2, 3, 1, 0, 2, 3, 0, // 20-29
  ];
  return DEPARTMENTS[deptMap[index] ?? index % 4];
}

// Verifies: FR-004 -- generateTestData returns all entities
export function generateTestData(): {
  users: User[];
  doors: Door[];
  controllers: Controller[];
  policies: Policy[];
} {
  // Shuffle clearance indices to avoid all Unclassified users being first
  const clearanceIndices = Array.from({ length: 30 }, (_, i) => i);
  for (let i = clearanceIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [clearanceIndices[i], clearanceIndices[j]] = [clearanceIndices[j], clearanceIndices[i]];
  }

  // Verifies: FR-004 -- ~30 users with realistic names
  const users: User[] = FIRST_NAMES.map((first, i) => {
    const last = LAST_NAMES[i];
    const dept = getDepartment(i);
    const clearance = getClearance(clearanceIndices[i]);
    const custom: Record<string, string> = {};

    // Verifies: FR-004 -- Some users with custom attributes
    if (i % 5 === 0) custom['project'] = pickRandom(['Phoenix', 'Atlas', 'Titan']);
    if (i % 7 === 0) custom['shift'] = pickRandom(['day', 'night', 'swing']);
    if (i % 11 === 0) custom['badge'] = pickRandom(['blue', 'gold', 'silver']);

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

  // Verifies: FR-004 -- 3 controllers
  const controllers: Controller[] = [
    { id: crypto.randomUUID(), name: 'Main Building Controller', location: 'Building 1, Floor 1', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Lab Wing Controller', location: 'Building 2, Floor 1', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Executive Wing Controller', location: 'Building 1, Floor 5', createdAt: new Date().toISOString() },
  ];

  // Verifies: FR-004 -- ~12 doors (server rooms, offices, labs, secure areas, executive floor)
  const doorDefs = [
    { name: 'Main Lobby', location: 'Building 1, Floor 1', ci: 0, desc: 'Main building entrance and reception area' },
    { name: 'Engineering Office A', location: 'Building 1, Floor 2', ci: 0, desc: 'Primary engineering workspace' },
    { name: 'Engineering Office B', location: 'Building 1, Floor 2', ci: 0, desc: 'Secondary engineering workspace' },
    { name: 'Server Room A', location: 'Building 1, Basement', ci: 0, desc: 'Primary server infrastructure room' },
    { name: 'Server Room B', location: 'Building 1, Basement', ci: 0, desc: 'Backup server infrastructure room' },
    { name: 'Research Lab 1', location: 'Building 2, Floor 1', ci: 1, desc: 'General research laboratory' },
    { name: 'Research Lab 2', location: 'Building 2, Floor 1', ci: 1, desc: 'Advanced research laboratory' },
    { name: 'Secure Lab', location: 'Building 2, Floor 2', ci: 1, desc: 'High-security research facility' },
    { name: 'Operations Center', location: 'Building 1, Floor 3', ci: 0, desc: 'Central operations and monitoring hub' },
    { name: 'Executive Suite', location: 'Building 1, Floor 5', ci: 2, desc: 'Executive offices and meeting rooms' },
    { name: 'Board Room', location: 'Building 1, Floor 5', ci: 2, desc: 'Executive board meeting room' },
    { name: 'Classified Archives', location: 'Building 2, Sub-basement', ci: 1, desc: 'Top-secret document storage vault' },
  ];

  const doors: Door[] = doorDefs.map(d => ({
    id: crypto.randomUUID(),
    name: d.name,
    location: d.location,
    controllerId: controllers[d.ci].id,
    description: d.desc,
    createdAt: new Date().toISOString(),
  }));

  // Verifies: FR-004 -- 5 policies of increasing complexity
  const policies: Policy[] = [
    {
      // Policy 1: Simple department check
      id: crypto.randomUUID(),
      name: 'Engineering Access',
      description: 'Grants engineering department access to engineering areas',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.department', operator: '==', value: 'Engineering' }],
      operator: 'AND',
      doorIds: [doors[1].id, doors[2].id, doors[3].id],
      createdAt: new Date().toISOString(),
    },
    {
      // Policy 2: Clearance level check
      id: crypto.randomUUID(),
      name: 'Confidential Clearance',
      description: 'Requires at least Confidential clearance for secure rooms',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '>=', value: 'Confidential' }],
      operator: 'AND',
      doorIds: [doors[3].id, doors[4].id, doors[5].id, doors[6].id],
      createdAt: new Date().toISOString(),
    },
    {
      // Policy 3: AND combining department + clearance
      id: crypto.randomUUID(),
      name: 'Secure Lab Access',
      description: 'Engineering department with Secret+ clearance for secure lab',
      rules: [
        { id: crypto.randomUUID(), attribute: 'user.department', operator: '==', value: 'Engineering' },
        { id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '>=', value: 'Secret' },
      ],
      operator: 'AND',
      doorIds: [doors[7].id],
      createdAt: new Date().toISOString(),
    },
    {
      // Policy 4: IN operator for multi-department access
      id: crypto.randomUUID(),
      name: 'Multi-Department Common',
      description: 'Access for Engineering, Operations, and Security staff to common areas',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.department', operator: 'IN', value: ['Engineering', 'Operations', 'Security'] }],
      operator: 'AND',
      doorIds: [doors[0].id, doors[8].id],
      createdAt: new Date().toISOString(),
    },
    {
      // Policy 5: TopSecret-only policy
      id: crypto.randomUUID(),
      name: 'TopSecret Only',
      description: 'Restricted to TopSecret clearance holders only',
      rules: [{ id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '==', value: 'TopSecret' }],
      operator: 'AND',
      doorIds: [doors[9].id, doors[10].id, doors[11].id],
      createdAt: new Date().toISOString(),
    },
  ];

  log.info('testData.generated', {
    users: users.length,
    doors: doors.length,
    controllers: controllers.length,
    policies: policies.length,
  });

  return { users, doors, controllers, policies };
}

// Verifies: FR-004 -- loadTestData clears existing data and populates with generated set
export function loadTestData(): void {
  const data = generateTestData();
  sessionStorage.setItem('abac_users', JSON.stringify(data.users));
  sessionStorage.setItem('abac_doors', JSON.stringify(data.doors));
  sessionStorage.setItem('abac_controllers', JSON.stringify(data.controllers));
  sessionStorage.setItem('abac_policies', JSON.stringify(data.policies));
  sessionStorage.removeItem('abac_test_results');
  log.info('testData.loaded');
}
