import bcrypt from 'bcryptjs';
import { z } from 'zod';

function bootstrapInput(values) {
  const result = z.object({
    orgName: z.string().trim().min(1).max(200),
    fullName: z.string().trim().min(1).max(200),
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(12).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  }).safeParse({ orgName: values.BOOTSTRAP_ORG_NAME, fullName: values.BOOTSTRAP_FULL_NAME,
    email: values.BOOTSTRAP_EMAIL, password: values.BOOTSTRAP_PASSWORD });
  if (values.ALLOW_ADMIN_BOOTSTRAP !== 'true' || !result.success) throw new Error('Bootstrap input invalid');
  return result.data;
}

export async function bootstrapAdmin(dbPool, values = process.env) {
  const input = bootstrapInput(values); // reject before any DB access; no raw validation details
  const client = await dbPool.connect();
  try {
    await client.query('BEGIN');
    // Shared with demo seed: no concurrent provisioning of duplicate organizations.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('nexus_crm_staff_provisioning'))");
    await client.query('LOCK TABLE organizations,users IN SHARE ROW EXCLUSIVE MODE');
    const { rows: orgs } = await client.query('SELECT id FROM organizations ORDER BY id');
    if (orgs.length > 1) throw new Error('Bootstrap state conflict');
    const { rows: [existing] } = await client.query('SELECT org_id,role,is_active FROM users WHERE lower(btrim(email))=$1', [input.email]);
    if (existing) {
      if (!orgs.length || existing.org_id !== orgs[0].id || existing.role !== 'admin' || !existing.is_active) {
        throw new Error('Bootstrap state conflict');
      }
      await client.query('COMMIT'); return false; // never update existing credentials or profile
    }
    const { rows: [{ populated }] } = await client.query('SELECT EXISTS(SELECT 1 FROM users) AS populated');
    if (populated) throw new Error('Bootstrap state conflict');
    const orgId = orgs[0]?.id ?? (await client.query('INSERT INTO organizations(name) VALUES ($1) RETURNING id', [input.orgName])).rows[0].id;
    const hash = await bcrypt.hash(input.password, 10);
    await client.query("INSERT INTO users(org_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,'admin')",
      [orgId, input.email, hash, input.fullName]);
    await client.query('COMMIT'); return true;
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
