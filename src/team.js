export const accountIdKey = (accountId) =>
  (accountId || "").trim().toLowerCase();

export function addStoreMember(team, storeId, values) {
  const accountId = accountIdKey(values.accountId);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(accountId))
    return {error: "Enter a valid UUID account ID.", field: "accountId"};
  const existing = team.find((member) => accountIdKey(member.accountId) === accountId);
  if (!existing)
    return {error: "No Paninda account matches this ID.", field: "accountId"};
  if (existing.storeIds.includes(storeId))
    return {error: "This account is already a member of this shop.", field: "accountId"};
  if (!["Manager", "Staff"].includes(values.role)) return {error: "Choose Manager or Staff.", field: "role"};
  return {
    team: team.map((member) =>
      member.id === existing.id
        ? {
            ...member,
            storeIds: [...member.storeIds, storeId],
            storeRoles: { ...member.storeRoles, [storeId]: values.role },
          }
        : member,
    ),
  };
}
