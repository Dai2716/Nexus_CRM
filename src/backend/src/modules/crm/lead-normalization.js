import { createHash, randomBytes } from 'node:crypto';
import { HttpError } from '../../utils/errors.js';

export function normalizeVietnamesePhone(value, field = 'phone') {
  if (value == null || String(value).trim() === '') return null;
  const compact = String(value).trim().replace(/[\s().-]/g, '');
  const invalid = () => new HttpError(400, 'Invalid phone number', { fieldErrors: { [field]: ['Invalid Vietnamese phone number'] } });
  if (!/^\+?\d+$/.test(compact)) throw invalid();
  if (/^\+84\d{9}$/.test(compact)) return compact;
  if (/^84\d{9}$/.test(compact)) return `+${compact}`;
  if (/^0\d{9}$/.test(compact)) return `+84${compact.slice(1)}`;
  throw invalid();
}

export const normalizeEmail = (value) => value == null || String(value).trim() === ''
  ? null
  : String(value).trim().toLowerCase();

export function normalizedContactsHash(contacts) {
  const canonical = JSON.stringify({
    phone: contacts.phone ?? null,
    email: contacts.email ?? null,
    guardian_phone: contacts.guardian_phone ?? null,
    guardian_email: contacts.guardian_email ?? null,
  });
  return createHash('sha256').update(canonical).digest('hex');
}

const legacyPhone = (column) => `CASE
  WHEN regexp_replace(COALESCE(${column},''),'[^0-9+]','','g') ~ '^\\+84[0-9]{9}$'
    THEN regexp_replace(COALESCE(${column},''),'[^0-9+]','','g')
  WHEN regexp_replace(COALESCE(${column},''),'[^0-9+]','','g') ~ '^84[0-9]{9}$'
    THEN '+' || regexp_replace(COALESCE(${column},''),'[^0-9+]','','g')
  WHEN regexp_replace(COALESCE(${column},''),'[^0-9+]','','g') ~ '^0[0-9]{9}$'
    THEN '+84' || substring(regexp_replace(COALESCE(${column},''),'[^0-9+]','','g') from 2)
  ELSE NULL END`;

export async function lockLeadContactKeys(client, orgId, contacts) {
  const keys = [
    contacts.phone && `phone:${contacts.phone}`,
    contacts.email && `email:${contacts.email}`,
    contacts.guardian_phone && `phone:${contacts.guardian_phone}`,
    contacts.guardian_email && `email:${contacts.guardian_email}`,
  ].filter(Boolean).map((key) => `${orgId}:${key}`).sort();
  for (const key of keys) await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [key]);
}

// Returns only a boolean; candidate identities and contact values never leave this query.
export async function hasLeadContactMatch(client, orgId, contacts, excludeLeadId = null) {
  const { rows: [row] } = await client.query(`
    WITH existing AS (
      SELECT id,
        ${legacyPhone('phone')} AS phone,
        lower(btrim(email)) AS email,
        ${legacyPhone('guardian_phone')} AS guardian_phone,
        lower(btrim(guardian_email)) AS guardian_email
      FROM leads
      WHERE org_id=$1 AND team_id IS NOT NULL AND ($6::uuid IS NULL OR id <> $6)
    )
    SELECT EXISTS (
      SELECT 1 FROM existing e
      WHERE ($2::text IS NOT NULL AND $2 IN (e.phone,e.guardian_phone))
         OR ($3::text IS NOT NULL AND $3 IN (e.email,e.guardian_email))
         OR ($4::text IS NOT NULL AND $4 IN (e.phone,e.guardian_phone))
         OR ($5::text IS NOT NULL AND $5 IN (e.email,e.guardian_email))
    ) AS matched`,
  [orgId, contacts.phone, contacts.email, contacts.guardian_phone, contacts.guardian_email, excludeLeadId]);
  return row.matched;
}

export async function issueDuplicateConfirmation(client, { orgId, actorId, operation, contacts }) {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const contactsHash = normalizedContactsHash(contacts);
  await client.query(`DELETE FROM lead_duplicate_confirmations
    WHERE expires_at <= clock_timestamp() OR consumed_at IS NOT NULL`);
  await client.query(`INSERT INTO lead_duplicate_confirmations
    (token_hash,org_id,actor_id,operation,contacts_hash,expires_at)
    VALUES ($1,$2,$3,$4,$5,clock_timestamp()+interval '5 minutes')`,
  [tokenHash, orgId, actorId, operation, contactsHash]);
  return token;
}

export async function consumeDuplicateConfirmation(client, { token, orgId, actorId, operation, contacts }) {
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const contactsHash = normalizedContactsHash(contacts);
  const { rowCount } = await client.query(`UPDATE lead_duplicate_confirmations
    SET consumed_at=clock_timestamp()
    WHERE token_hash=$1 AND org_id=$2 AND actor_id=$3 AND operation=$4
      AND contacts_hash=$5 AND consumed_at IS NULL AND expires_at>clock_timestamp()`,
  [tokenHash, orgId, actorId, operation, contactsHash]);
  if (!rowCount) throw new HttpError(409, 'Duplicate confirmation is invalid or expired', { code: 'DUPLICATE_CONFIRMATION_INVALID' });
}
