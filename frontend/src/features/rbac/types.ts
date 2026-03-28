export type Role = {
  id: string;
  name: string;
  description?: string | null;
};

export type Permission = {
  id: string;
  code: string;
  description?: string | null;
};

export type RoleAssignmentPayload = {
  user_id: string;
  role_name: string;
};
