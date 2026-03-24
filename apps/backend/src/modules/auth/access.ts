type UserRoleWithPermissions = {
  role: {
    name: string;
    rolePermissions?: Array<{
      permission: {
        key: string;
      };
    }>;
  };
};

export function resolveUserAccess(userRoles: UserRoleWithPermissions[]) {
  const roles = Array.from(new Set(userRoles.map((entry) => entry.role.name)));

  const permissions = Array.from(
    new Set(
      userRoles.flatMap((entry) =>
        (entry.role.rolePermissions || []).map((item) => item.permission.key)
      )
    )
  );

  const primaryRole = roles[0] ?? "customer";

  return {
    primaryRole,
    roles,
    permissions
  };
}
