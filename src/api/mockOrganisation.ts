/**
 * In-memory organisation backend — no network.
 *
 * The seven departments are NOT written out again here: they are read from
 * mockDashboard, which is where the rest of the app gets them. Re-listing them
 * would mean renaming a department in two files, and a rename that was only
 * done in one would show a different org chart from the Team screen.
 *
 * The levels above a department (industries, ministers, companies) and the
 * people below it are sample data with no other home yet.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import { listDepartments } from './mockDashboard';
import type { Department, OrgNode } from '@/types';

const EMPLOYEES: OrgNode[] = [
  { id: 'e1', name: 'Chetan Kumar', subtitle: 'Head agent', isYours: true, children: [] },
  { id: 'e2', name: 'Eman Rey', subtitle: 'Department leader', children: [] },
  { id: 'e3', name: 'Priya N.', subtitle: 'Engineer', children: [] },
  { id: 'e4', name: 'Arjun M.', subtitle: 'Engineer', children: [] },
  { id: 'e5', name: 'Sara K.', subtitle: 'Designer', children: [] },
  { id: 'e6', name: 'Dev P.', subtitle: 'QA', children: [] },
];

/**
 * Which company each department sits under. Keyed by department id so a
 * renamed department keeps its place in the tree.
 */
const COMPANY_OF_DEPARTMENT: Record<string, string> = {
  d1: 'co1',
  d6: 'co1',
  d7: 'co1',
  d2: 'co3',
  d3: 'co3',
  d4: 'co3',
  d5: 'co3',
};

/** Only your own department has people recorded against it so far. */
function departmentNode(department: Department): OrgNode {
  return {
    id: department.id,
    name: department.name,
    subtitle: `Leader · ${department.leader}`,
    isYours: department.isYours,
    childLabel: 'Employees',
    children: department.isYours ? EMPLOYEES.map((e) => ({ ...e })) : [],
  };
}

export async function getOrganisation(): Promise<OrgNode> {
  const departments = await listDepartments();

  const inCompany = (companyId: string): OrgNode[] =>
    departments
      .filter((department) => COMPANY_OF_DEPARTMENT[department.id] === companyId)
      .map(departmentNode);

  return {
    id: 'root',
    name: 'Organisation',
    childLabel: 'Industries',
    children: [
      {
        id: 'i1',
        name: 'Technology',
        subtitle: '1 minister · 2 companies',
        childLabel: 'Ministers',
        children: [
          {
            id: 'm1',
            name: 'Minister of Technology',
            subtitle: 'Eman Rey',
            childLabel: 'Companies',
            children: [
              {
                id: 'co1',
                name: 'Vega Rey Technologies',
                subtitle: 'Operating company',
                childLabel: 'Departments',
                children: inCompany('co1'),
              },
              {
                id: 'co2',
                name: 'Vega Rey Labs',
                subtitle: 'Research company',
                childLabel: 'Departments',
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: 'i2',
        name: 'Finance & Governance',
        subtitle: '1 minister · 1 company',
        childLabel: 'Ministers',
        children: [
          {
            id: 'm2',
            name: 'Minister of Finance',
            subtitle: 'Eman Rey',
            childLabel: 'Companies',
            children: [
              {
                id: 'co3',
                name: 'Vega Rey Capital',
                subtitle: 'Operating company',
                childLabel: 'Departments',
                children: inCompany('co3'),
              },
            ],
          },
        ],
      },
    ],
  };
}
