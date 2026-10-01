import bcrypt from 'bcryptjs';
import { pool, tx } from './pool.js';
import { DEFAULT_STAGES } from '../modules/auth/auth.service.js';

await tx(async (c) => {
  const { rows: [org] } = await c.query(`INSERT INTO organizations(name) VALUES ('Trung tâm Demo') RETURNING id`);
  const { rows: [team] } = await c.query(`INSERT INTO teams(org_id,name) VALUES ($1,'Đội tư vấn A') RETURNING id`, [org.id]);
  const hash = await bcrypt.hash('123456', 10);
  const users = [
    ['admin@demo.vn', 'Quản trị viên', 'admin', null],
    ['manager@demo.vn', 'Trưởng nhóm tư vấn', 'manager', team.id],
    ['tvv@demo.vn', 'Tư vấn viên 1', 'counselor', team.id],
  ];
  for (const [email, name, role, teamId] of users)
    await c.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5,$6)`,
      [org.id, teamId, email, hash, name, role]);
  for (const [i, s] of DEFAULT_STAGES.entries())
    await c.query(`INSERT INTO pipeline_stages(org_id,name,position,is_won,is_lost) VALUES ($1,$2,$3,$4,$5)`,
      [org.id, s.name, i + 1, !!s.won, !!s.lost]);
  await c.query(`INSERT INTO courses(org_id,code,name,tuition,capacity) VALUES
    ($1,'IELTS-5.5','IELTS 5.5',12000000,20), ($1,'TOAN-9','Toán lớp 9',4000000,25)`, [org.id]);
});
console.log('Seeded. Login: admin@demo.vn / manager@demo.vn / tvv@demo.vn — mật khẩu 123456');
await pool.end();
