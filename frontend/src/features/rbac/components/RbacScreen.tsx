'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { rbacApi } from '@/features/rbac/api/rbacApi';
import { RoleAssignmentPayload } from '@/features/rbac/types';

export function RbacScreen() {
  const queryClient = useQueryClient();
  const rolesQuery = useQuery({ queryKey: ['rbac', 'roles'], queryFn: rbacApi.listRoles });
  const permissionsQuery = useQuery({
    queryKey: ['rbac', 'permissions'],
    queryFn: rbacApi.listPermissions,
  });
  const usersQuery = useQuery({ queryKey: ['rbac', 'users'], queryFn: rbacApi.listUsers });
  const [assignment, setAssignment] = useState<RoleAssignmentPayload>({
    user_id: '',
    role_name: '',
  });
  const assignMutation = useMutation({
    mutationFn: rbacApi.assignRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
    },
  });

  const isLoading =
    rolesQuery.isLoading || permissionsQuery.isLoading || usersQuery.isLoading;
  const error = rolesQuery.error || permissionsQuery.error || usersQuery.error;

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoadingState label="Loading RBAC data..." />
      </div>
    );
  }

  if (error) {
    const message = error instanceof Error ? error.message : 'Unable to load RBAC data.';
    return (
      <ErrorState
        title="RBAC unavailable"
        description={message}
        action={
          <button
            onClick={() => {
              rolesQuery.refetch();
              permissionsQuery.refetch();
              usersQuery.refetch();
            }}
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-rose-600 shadow"
          >
            Retry
          </button>
        }
      />
    );
  }

  const users = usersQuery.data ?? [];
  const roles = rolesQuery.data ?? [];
  const permissions = permissionsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="RBAC Management"
        description="Review roles, permissions, and assign access to teammates."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Roles"
          description="Available roles that can be assigned to users."
        >
          <ul className="space-y-3">
            {roles.map((role) => (
              <li key={role.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <p className="text-sm font-semibold text-slate-900">{role.name}</p>
                {role.description && (
                  <p className="text-xs text-slate-500">{role.description}</p>
                )}
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title="Permissions"
          description="Fine-grained permissions linked to roles."
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {permissions.map((permission) => (
              <li
                key={permission.id}
                className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <p className="font-semibold text-slate-900">{permission.code}</p>
                {permission.description && (
                  <p className="text-xs text-slate-500">{permission.description}</p>
                )}
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard
        title="Assign role"
        description="Grant access by selecting a user and role."
      >
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            assignMutation.mutate(assignment);
          }}
        >
          <label className="text-sm text-slate-600">
            Select user
            <select
              value={assignment.user_id}
              onChange={(event) =>
                setAssignment((prev) => ({ ...prev, user_id: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              required
            >
              <option value="">Choose user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.full_name} · {user.email}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm text-slate-600">
            Select role
            <select
              value={assignment.role_name}
              onChange={(event) =>
                setAssignment((prev) => ({ ...prev, role_name: event.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              required
            >
              <option value="">Choose role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.name}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={assignMutation.isPending}
            >
              {assignMutation.isPending ? 'Assigning…' : 'Assign role'}
            </button>
            {assignMutation.isSuccess && (
              <span className="text-sm text-emerald-600">Role assigned successfully.</span>
            )}
            {assignMutation.isError && (
              <span className="text-sm text-rose-600">
                {assignMutation.error instanceof Error
                  ? assignMutation.error.message
                  : 'Unable to assign role.'}
              </span>
            )}
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
