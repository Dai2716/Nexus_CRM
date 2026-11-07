// Generic row-scope helper. Each module must authorize roles before calling it.
// Admin gets organization-wide scope only in modules that permit Admin; Lead Management rejects Admin first.
// Manager gets same-team plus self scope; Counselor gets own-record scope.
// `col` is the user-ID column (for example, owner_id); `startIdx` is the next SQL placeholder.
export function scopeClause(user, col, startIdx) {
  if (user.role === 'admin') return { clause: '', params: [] };
  if (user.role === 'manager')
    return {
      clause: `${col} IN (SELECT id FROM users WHERE team_id = $${startIdx} OR id = $${startIdx + 1})`,
      params: [user.teamId, user.id],
    };
  return { clause: `${col} = $${startIdx}`, params: [user.id] };
}
