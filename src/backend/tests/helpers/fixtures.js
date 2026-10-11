import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { assertTestDatabase } from './guard.js';

export async function staffFixture(pool) {
  await assertTestDatabase(pool);
  const password = `synthetic-${randomUUID()}`;
  const hash = await bcrypt.hash(password, 10);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [org] } = await client.query("INSERT INTO organizations(name) VALUES ('Synthetic Integration Organization') RETURNING id");
    const teams = [];
    for (const name of ['Synthetic Team A', 'Synthetic Team B']) {
      teams.push((await client.query('INSERT INTO teams(org_id,name) VALUES ($1,$2) RETURNING id', [org.id, name])).rows[0].id);
    }
    const users = {};
    for (const [key, role, team] of [['admin','admin',null], ['manager','manager',teams[0]],
      ['counselorA','counselor',teams[0]], ['counselorB','counselor',teams[1]], ['inactiveCounselor','counselor',teams[0]]]) {
      const email = `${key.toLowerCase()}-${randomUUID()}@example.test`;
      users[key] = (await client.query('INSERT INTO users(org_id,team_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,email,role',
        [org.id, team, email, hash, `Synthetic ${key}`, role])).rows[0];
    }
    await client.query('UPDATE users SET is_active=false WHERE id=$1', [users.inactiveCounselor.id]);
    await client.query('COMMIT');
    return { orgId: org.id, teams, users, password,
      cleanup: async () => {
        await assertTestDatabase(pool); // re-check identity before cleanup
        await pool.query('DELETE FROM organizations WHERE id=$1', [org.id]);
      } };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
