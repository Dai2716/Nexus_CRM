import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { DEFAULT_STAGES } from '../modules/auth/auth.service.js';

export async function seedDemo(dbPool) {
  if (!['development', 'test'].includes(env.nodeEnv) || process.env.ALLOW_DEMO_SEED !== 'true') {
    throw new Error('Demo seed requires development/test mode and ALLOW_DEMO_SEED=true');
  }
  const client = await dbPool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('nexus_crm_staff_provisioning'))");
    await client.query('LOCK TABLE organizations,users IN SHARE ROW EXCLUSIVE MODE');
    const emails = ['admin@demo.vn', 'manager@demo.vn', 'tvv@demo.vn'];
    const existing = await client.query('SELECT email,org_id FROM users WHERE lower(btrim(email))=ANY($1)', [emails]);
    if (existing.rows.length) {
      if (existing.rows.length !== 3 || new Set(existing.rows.map((row) => row.org_id)).size !== 1) {
        throw new Error('Partial/conflicting demo accounts; refuse automatic repair');
      }
      await client.query('COMMIT'); return false; // never reset existing passwords/roles
    }
    const { rows: [{ populated }] } = await client.query('SELECT EXISTS(SELECT 1 FROM organizations) AS populated');
    if (populated) throw new Error('Existing organization; refuse creating a demo organization');
    const { rows: [org] } = await client.query("INSERT INTO organizations(name) VALUES ('Synthetic Demo Organization') RETURNING id");
    const { rows: [team] } = await client.query("INSERT INTO teams(org_id,name) VALUES ($1,'Synthetic Team A') RETURNING id", [org.id]);
    const hash = await bcrypt.hash('synthetic-demo-password', 10);
    for (const [i, role] of ['admin', 'manager', 'counselor'].entries()) {
      await client.query('INSERT INTO users(org_id,team_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5,$6)',
        [org.id, role === 'admin' ? null : team.id, emails[i], hash, `Synthetic ${role}`, role]);
    }
    for (const [i, stage] of DEFAULT_STAGES.entries()) {
      await client.query('INSERT INTO pipeline_stages(org_id,name,position,is_won,is_lost) VALUES ($1,$2,$3,$4,$5)',
        [org.id, stage.name, i + 1, !!stage.won, !!stage.lost]);
    }
    await client.query("INSERT INTO courses(org_id,code,name,tuition,capacity) VALUES ($1,'DEMO-COURSE','Synthetic Course',1000000,20)", [org.id]);
    await client.query('COMMIT'); return true;
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
