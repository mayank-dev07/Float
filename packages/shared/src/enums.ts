export const ROLES = ['SUPER_ADMIN', 'ADMIN', 'CXO', 'GRIEVANCE_OFFICER'] as const;
export type Role = (typeof ROLES)[number];

export const REQUEST_TYPES = ['ACCESS', 'CORRECTION', 'COMPLETION', 'UPDATING', 'ERASURE', 'GRIEVANCE', 'NOMINATION', 'WITHDRAWAL'] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

export const REQUEST_STATUSES = ['NEW', 'VERIFYING', 'IN_PROGRESS', 'AWAITING_SYSTEMS', 'COMPLETED', 'REJECTED'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const CHANNELS = ['WIDGET', 'PORTAL', 'API', 'DASHBOARD'] as const;
export type Channel = (typeof CHANNELS)[number];

export const ROLE_HOME: Record<Role, string> = {
  SUPER_ADMIN: '/app/platform',
  ADMIN: '/app/admin',
  CXO: '/app/cxo',
  GRIEVANCE_OFFICER: '/app/dpo',
};
