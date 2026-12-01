/**
 * Walking the organisation tree.
 *
 * The trail is what makes the breadcrumbs work, and it is the part a renderer
 * test would not catch: breadcrumbs that are merely missing an ancestor still
 * look fine on screen.
 */
import { findOrgNode, levelLabel, orgInitials } from '@/lib/organisation';
import type { OrgNode } from '@/types';

const tree: OrgNode = {
  id: 'root',
  name: 'Organisation',
  childLabel: 'Industries',
  children: [
    {
      id: 'i1',
      name: 'Technology',
      childLabel: 'Ministers',
      children: [
        {
          id: 'm1',
          name: 'Minister of Technology',
          childLabel: 'Companies',
          children: [
            {
              id: 'co1',
              name: 'Vega Rey Technologies',
              childLabel: 'Departments',
              children: [
                {
                  id: 'd1',
                  name: 'Technology & AI',
                  childLabel: 'Employees',
                  children: [{ id: 'e1', name: 'Chetan Kumar', children: [] }],
                },
                // An empty level, not a person.
                { id: 'd6', name: 'Operations', childLabel: 'Employees', children: [] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

describe('findOrgNode', () => {
  it('finds the root itself', () => {
    const found = findOrgNode(tree, 'root');
    expect(found?.node.id).toBe('root');
    expect(found?.trail.map((n) => n.id)).toEqual(['root']);
  });

  it('returns the whole trail down to a leaf, which the breadcrumbs render', () => {
    const found = findOrgNode(tree, 'e1');
    expect(found?.node.name).toBe('Chetan Kumar');
    expect(found?.trail.map((n) => n.id)).toEqual(['root', 'i1', 'm1', 'co1', 'd1', 'e1']);
  });

  it('finds a node at an intermediate depth', () => {
    const found = findOrgNode(tree, 'co1');
    expect(found?.trail.map((n) => n.id)).toEqual(['root', 'i1', 'm1', 'co1']);
  });

  it('returns null for an id that is not in the tree', () => {
    // Reachable from outside the app via a deep link, so this has to be a
    // value the screen can report rather than a crash.
    expect(findOrgNode(tree, 'nope')).toBeNull();
  });
});

describe('levelLabel', () => {
  it('counts the children using their own plural label', () => {
    expect(levelLabel(tree)).toBe('1 industries');
    const company = findOrgNode(tree, 'co1');
    expect(levelLabel(company!.node)).toBe('2 departments');
  });

  it('calls a childless node with a childLabel an empty level, not a person', () => {
    // A department with nobody in it is still a department. Labelling it
    // "Person" was the bug this distinction exists to prevent.
    const empty = findOrgNode(tree, 'd6');
    expect(levelLabel(empty!.node)).toBe('No employees yet');
  });

  it('calls a childless node with no childLabel a person', () => {
    const person = findOrgNode(tree, 'e1');
    expect(levelLabel(person!.node)).toBe('Person');
  });
});

describe('orgInitials', () => {
  it('takes the first letter of each significant word', () => {
    expect(orgInitials('Chetan Kumar')).toBe('CK');
    expect(orgInitials('Vega Rey Technologies')).toBe('VR');
  });

  it('skips short connectives so a title reads by its subject', () => {
    // "Minister of Technology" is MT, not MO.
    expect(orgInitials('Minister of Technology')).toBe('MT');
  });

  it('keeps short all-caps words, which are acronyms rather than connectives', () => {
    expect(orgInitials('AI Research')).toBe('AR');
  });
});
