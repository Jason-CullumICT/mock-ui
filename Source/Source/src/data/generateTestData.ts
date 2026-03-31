// Verifies: FR-004 — Realistic test data generator
import type { User, Door, Controller, Policy, ClearanceLevel } from '../types/index.ts';

const FIRST_NAMES = [
  'Sarah', 'James', 'Maria', 'David', 'Emily', 'Michael', 'Jessica', 'Robert',
  'Ashley', 'William', 'Amanda', 'Richard', 'Stephanie', 'Joseph', 'Nicole',
  'Thomas', 'Elizabeth', 'Christopher', 'Jennifer', 'Daniel', 'Laura', 'Matthew',
  'Megan', 'Anthony', 'Rachel', 'Andrew', 'Samantha', 'Kevin', 'Katherine', 'Brian',
  'Olivia', 'Marcus',
];

const LAST_NAMES = [
  'Chen', 'Rodriguez', 'Patel', 'Kim', 'Nakamura', 'Thompson', 'Garcia', 'Mueller',
  'Okafor', 'Anderson', 'Wright', 'Singh', 'Johansson', 'Williams', 'Brown',
  'Martinez', 'Taylor', 'Wilson', 'Moore', 'Jackson', 'Lee', 'Harris', 'Clark',
  'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Scott', 'Adams', 'Baker',
];

const ROLES_BY_DEPT: Record<string, string[]> = {
  Engineering: ['Software Engineer', 'Senior Engineer', 'Tech Lead', 'DevOps Engineer', 'QA Engineer', 'Staff Engineer', 'Platform Engineer'],
  Security: ['Security Analyst', 'SOC Lead', 'Penetration Tester', 'Security Engineer', 'CISO', 'Incident Responder'],
  Operations: ['Ops Manager', 'Facility Coordinator', 'Systems Administrator', 'Network Engineer', 'IT Support Lead'],
  Executive: ['CEO', 'CTO', 'VP Engineering', 'VP Operations', 'Director of Security', 'CFO'],
};

const CUSTOM_ATTRS: Record<string, string>[] = [
  { project: 'Phoenix' },
  { project: 'Titan' },
  { shift: 'night' },
  { shift: 'day' },
  { region: 'west' },
  { region: 'east' },
  { team: 'alpha' },
  { team: 'bravo' },
];

function pick<T>(arr: readonly T[] | T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function assignClearance(index: number, total: number): ClearanceLevel {
  // Verifies: FR-004 — Clearance distribution 40/30/20/10
  const pct = index / total;
  if (pct < 0.4) return 'Unclassified';
  if (pct < 0.7) return 'Confidential';
  if (pct < 0.9) return 'Secret';
  return 'TopSecret';
}

function assignDepartment(index: number): string {
  const depts = ['Engineering', 'Security', 'Operations', 'Executive'];
  // Roughly even distribution with slight weighting toward Engineering
  if (index % 4 === 0 || index % 7 === 0) return 'Engineering';
  return depts[index % 4]!;
}

// Verifies: FR-004 — Generate ~30 users with realistic names across 4 departments
function generateUsers(): User[] {
  const users: User[] = [];
  const usedNames = new Set<string>();
  const total = 30;

  for (let i = 0; i < total; i++) {
    let name: string;
    do {
      name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    } while (usedNames.has(name));
    usedNames.add(name);

    const department = assignDepartment(i);
    const clearanceLevel = assignClearance(i, total);
    const role = pick(ROLES_BY_DEPT[department]!);
    const email = `${name.toLowerCase().replace(' ', '.')}@company.com`;

    const customAttributes: Record<string, string> = {};
    // ~40% of users get a custom attribute
    if (i % 3 === 0) {
      const attr = pick(CUSTOM_ATTRS);
      Object.assign(customAttributes, attr);
    }

    users.push({
      id: crypto.randomUUID(),
      name,
      email,
      department,
      role,
      clearanceLevel,
      customAttributes,
      createdAt: new Date().toISOString(),
    });
  }

  return users;
}

// Verifies: FR-004 — Generate 3 controllers
function generateControllers(): Controller[] {
  return [
    { id: crypto.randomUUID(), name: 'Main Building Controller', location: 'Building 1, Basement', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Lab Wing Controller', location: 'Building 2, Floor 1', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Executive Wing Controller', location: 'Building 1, Floor 5', createdAt: new Date().toISOString() },
  ];
}

// Verifies: FR-004 — Generate ~12 doors assigned to controllers
function generateDoors(controllers: Controller[]): Door[] {
  const [main, lab, exec] = controllers;
  return [
    { id: crypto.randomUUID(), name: 'Main Lobby', location: 'Building 1, Floor 1', controllerId: main!.id, description: 'Primary building entrance', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Server Room A', location: 'Building 1, Basement', controllerId: main!.id, description: 'Primary server infrastructure room', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Server Room B', location: 'Building 1, Basement', controllerId: main!.id, description: 'Backup server infrastructure room', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Engineering Office', location: 'Building 1, Floor 2', controllerId: main!.id, description: 'Open plan engineering workspace', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Operations Center', location: 'Building 1, Floor 3', controllerId: main!.id, description: 'Network operations and monitoring center', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Research Lab 1', location: 'Building 2, Floor 1', controllerId: lab!.id, description: 'General research laboratory', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Research Lab 2', location: 'Building 2, Floor 1', controllerId: lab!.id, description: 'Advanced research laboratory', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Secure Lab', location: 'Building 2, Floor 2', controllerId: lab!.id, description: 'High-security classified research lab', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Data Center', location: 'Building 2, Basement', controllerId: lab!.id, description: 'Core data center with sensitive equipment', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Executive Boardroom', location: 'Building 1, Floor 5', controllerId: exec!.id, description: 'Executive meeting and briefing room', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Executive Office Suite', location: 'Building 1, Floor 5', controllerId: exec!.id, description: 'C-suite office area', createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Classified Archive', location: 'Building 1, Floor 5', controllerId: exec!.id, description: 'Top-secret document storage', createdAt: new Date().toISOString() },
  ];
}

// Verifies: FR-004 — Generate 5 policies of increasing complexity
function generatePolicies(doors: Door[]): Policy[] {
  const doorByName = (name: string) => doors.find(d => d.name === name)!;

  return [
    {
      id: crypto.randomUUID(),
      name: 'Engineering Access',
      description: 'Grants Engineering department access to engineering areas',
      operator: 'AND',
      rules: [
        { id: crypto.randomUUID(), attribute: 'user.department', operator: '==', value: 'Engineering' },
      ],
      doorIds: [
        doorByName('Engineering Office').id,
        doorByName('Research Lab 1').id,
        doorByName('Research Lab 2').id,
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: 'Confidential Clearance',
      description: 'Grants access to secure rooms for Confidential+ clearance',
      operator: 'AND',
      rules: [
        { id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '>=', value: 'Confidential' },
      ],
      doorIds: [
        doorByName('Server Room A').id,
        doorByName('Server Room B').id,
        doorByName('Data Center').id,
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: 'Secure Lab Access',
      description: 'Engineering staff with Secret+ clearance can access secure labs',
      operator: 'AND',
      rules: [
        { id: crypto.randomUUID(), attribute: 'user.department', operator: '==', value: 'Engineering' },
        { id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '>=', value: 'Secret' },
      ],
      doorIds: [
        doorByName('Secure Lab').id,
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: 'Multi-Department Common',
      description: 'Engineering, Operations, and Security can access common areas',
      operator: 'AND',
      rules: [
        { id: crypto.randomUUID(), attribute: 'user.department', operator: 'IN', value: ['Engineering', 'Operations', 'Security'] },
      ],
      doorIds: [
        doorByName('Main Lobby').id,
        doorByName('Operations Center').id,
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: 'TopSecret Only',
      description: 'Only TopSecret clearance can access executive and classified areas',
      operator: 'AND',
      rules: [
        { id: crypto.randomUUID(), attribute: 'user.clearanceLevel', operator: '==', value: 'TopSecret' },
      ],
      doorIds: [
        doorByName('Executive Boardroom').id,
        doorByName('Executive Office Suite').id,
        doorByName('Classified Archive').id,
      ],
      createdAt: new Date().toISOString(),
    },
  ];
}

export function generateTestData() {
  const controllers = generateControllers();
  const doors = generateDoors(controllers);
  const policies = generatePolicies(doors);
  const users = generateUsers();
  return { users, doors, controllers, policies };
}

// Verifies: FR-004 — loadTestData clears existing data and populates
export function loadTestData(): void {
  const { users, doors, controllers, policies } = generateTestData();
  sessionStorage.setItem('abac_users', JSON.stringify(users));
  sessionStorage.setItem('abac_doors', JSON.stringify(doors));
  sessionStorage.setItem('abac_controllers', JSON.stringify(controllers));
  sessionStorage.setItem('abac_policies', JSON.stringify(policies));
  sessionStorage.removeItem('abac_test_results');
}
