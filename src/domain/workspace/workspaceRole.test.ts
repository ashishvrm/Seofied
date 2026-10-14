import { describe, expect, it } from 'vitest';
import { planDefinition, PLANS, usageLabel } from './plans';
import { RolePermissions, roleLabel, WORKSPACE_ROLES } from './workspaceRole';

describe('RolePermissions', () => {
  const allowed = (pick: (permissions: RolePermissions) => boolean) => WORKSPACE_ROLES.filter((role) => pick(new RolePermissions(role)));

  it('lets everyone but client viewers edit client data and create clients', () => {
    expect(allowed((permissions) => permissions.canEditClientData)).toEqual(['analyst', 'strategist', 'admin']);
    expect(allowed((permissions) => permissions.canCreateClients)).toEqual(['analyst', 'strategist', 'admin']);
  });

  it('keeps workspace management to admins', () => {
    expect(allowed((permissions) => permissions.canManageWorkspace)).toEqual(['admin']);
  });

  it('lets strategists and admins approve agent actions and sensitive review replies', () => {
    expect(allowed((permissions) => permissions.canApproveAgentActions)).toEqual(['strategist', 'admin']);
    expect(allowed((permissions) => permissions.canApproveReviewReplies)).toEqual(['strategist', 'admin']);
  });

  it('labels every role', () => {
    expect(WORKSPACE_ROLES.map(roleLabel)).toEqual(['Client viewer', 'Analyst', 'Strategist', 'Admin']);
  });
});

describe('plans', () => {
  it('raise limits from plan to plan, with no limit on Enterprise', () => {
    const [starter, growth, enterprise] = PLANS;
    expect(starter.clientLimit!).toBeLessThan(growth.clientLimit!);
    expect(starter.seatLimit!).toBeLessThan(growth.seatLimit!);
    expect(enterprise).toMatchObject({ clientLimit: null, seatLimit: null });
  });

  it('reads unknown plan keys as Starter', () => {
    expect(planDefinition('growth').label).toBe('Growth');
    expect(planDefinition('legacy-gold').key).toBe('starter');
  });

  it('labels usage against a limit', () => {
    expect(usageLabel(3, 15)).toBe('3 of 15');
    expect(usageLabel(3, null)).toBe('3');
  });
});
