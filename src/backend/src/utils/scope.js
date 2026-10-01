// Phân quyền dữ liệu theo role:
//  admin     -> toàn bộ dữ liệu của tổ chức
//  manager   -> dữ liệu của tư vấn viên trong team của mình (và của chính mình)
//  counselor -> chỉ dữ liệu của mình
// col: cột chứa user id (vd 'owner_id'); startIdx: số thứ tự placeholder $n tiếp theo
export function scopeClause(user, col, startIdx) {
  if (user.role === 'admin') return { clause: '', params: [] };
  if (user.role === 'manager')
    return {
      clause: `${col} IN (SELECT id FROM users WHERE team_id = $${startIdx} OR id = $${startIdx + 1})`,
      params: [user.teamId, user.id],
    };
  return { clause: `${col} = $${startIdx}`, params: [user.id] };
}
