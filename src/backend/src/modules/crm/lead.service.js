import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { appendLeadStageHistory } from './lead-history.js';
import {
  consumeDuplicateConfirmation, hasLeadContactMatch, issueDuplicateConfirmation,
  lockLeadContactKeys, normalizeEmail, normalizeVietnamesePhone,
} from './lead-normalization.js';
import { assertExpectedVersion, assertLeadNotLost, leadTeamReadScopeClause, resolveCreateOwner } from './lead-policy.js';
import { availabilitySchema } from './course-constants.js';

const optionalText = (max) => z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().max(max).optional(),
);
const optionalEmail = z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().email().max(254).transform((value) => value.toLowerCase()).optional(),
);
const optionalUuid = z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().uuid().optional(),
);
const LEAD_SOURCES = ['Walk-in','Referral','Facebook','Website','Phone Call','Other'];
const dateOnly = z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10) === value;
  }).optional(),
);

export const createLeadSchema = z.object({
  full_name: z.string().trim().min(1).max(200),
  dob: dateOnly,
  phone: optionalText(40),
  email: optionalEmail,
  guardian_name: optionalText(200),
  guardian_phone: optionalText(40),
  guardian_email: optionalEmail,
  source: z.enum(['Walk-in','Referral','Facebook','Website','Phone Call','Other']),
  course_ids: z.array(z.string().uuid()).max(50).default([]),
  learning_needs: optionalText(5000),
  availability_slots: availabilitySchema.optional(),
  notes: optionalText(5000),
  owner_id: optionalUuid,
  duplicate_confirmation_token: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().regex(/^[A-Za-z0-9_-]{40,64}$/).optional(),
  ),
}).strict().superRefine((input, ctx) => {
  if (!input.phone && !input.email) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['phone'], message: 'Phone or email is required' });
  if (new Set(input.course_ids).size !== input.course_ids.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['course_ids'], message: 'Course IDs must be unique' });
  }
});

const nullableText = (max) => z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? null : value,
  z.string().trim().max(max).nullable().optional(),
);
const nullableEmail = z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? null : value,
  z.string().trim().email().max(254).transform((value) => value.toLowerCase()).nullable().optional(),
);
const nullableDateOnly = z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? null : value,
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10) === value;
  }).nullable().optional(),
);

export const updateLeadSchema = z.object({
  full_name: z.string().trim().min(1).max(200).optional(),
  dob: nullableDateOnly,
  phone: nullableText(40),
  email: nullableEmail,
  guardian_name: nullableText(200),
  guardian_phone: nullableText(40),
  guardian_email: nullableEmail,
  source: z.string().trim().min(1).max(100).optional(),
  course_ids: z.array(z.string().uuid()).max(50).optional(),
  learning_needs: nullableText(5000),
  availability_slots: availabilitySchema.optional(),
  notes: nullableText(5000),
  expected_version: z.number().int().positive(),
  duplicate_confirmation_token: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().regex(/^[A-Za-z0-9_-]{40,64}$/).optional(),
  ),
}).strict().superRefine((input, ctx) => {
  if (input.course_ids && new Set(input.course_ids).size !== input.course_ids.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['course_ids'], message: 'Course IDs must be unique' });
  }
});

function normalizedInput(input) {
  return {
    ...input,
    phone: normalizeVietnamesePhone(input.phone, 'phone'),
    email: normalizeEmail(input.email),
    guardian_phone: normalizeVietnamesePhone(input.guardian_phone, 'guardian_phone'),
    guardian_email: normalizeEmail(input.guardian_email),
  };
}

async function assertCoursesBelongToOrg(client, orgId, courseIds) {
  if (!courseIds.length) return;
  const { rowCount } = await client.query('SELECT id FROM courses WHERE org_id=$1 AND id=ANY($2::uuid[])', [orgId, courseIds]);
  if (rowCount !== courseIds.length) throw new HttpError(400, 'One or more courses are unavailable', { fieldErrors: { course_ids: ['Select valid courses'] } });
}

async function requireActiveActorTeam(client, actor) {
  if (!['manager', 'counselor'].includes(actor.role)) {
    throw new HttpError(403, 'Lead creation is not permitted');
  }
  const { rows: [identity] } = await client.query(`SELECT u.team_id
    FROM users u
    JOIN teams t ON t.id=u.team_id AND t.org_id=u.org_id
    WHERE u.id=$1 AND u.org_id=$2 AND u.role=$3
      AND u.is_active=true AND t.is_active=true
    FOR SHARE OF u,t`, [actor.id, actor.orgId, actor.role]);
  if (!identity?.team_id) throw new HttpError(403, 'An active team is required to create leads');
  return identity.team_id;
}

export async function createLead(actor, rawInput, { requestId, ip } = {}) {
  const input = normalizedInput(createLeadSchema.parse(rawInput));
  const contacts = {
    phone: input.phone ?? null,
    email: input.email ?? null,
    guardian_phone: input.guardian_phone ?? null,
    guardian_email: input.guardian_email ?? null,
  };

  return tx(async (client) => {
    const teamId = await requireActiveActorTeam(client, actor);
    const scopedActor = { ...actor, teamId };
    await lockLeadContactKeys(client, actor.orgId, contacts);
    const ownerId = await resolveCreateOwner(client, scopedActor, input.owner_id);
    await assertCoursesBelongToOrg(client, actor.orgId, input.course_ids);

    if (input.duplicate_confirmation_token) {
      await consumeDuplicateConfirmation(client, {
        token: input.duplicate_confirmation_token, orgId: actor.orgId,
        actorId: actor.id, operation: 'create', contacts,
      });
    } else if (await hasLeadContactMatch(client, actor.orgId, contacts)) {
      const confirmationToken = await issueDuplicateConfirmation(client, {
        orgId: actor.orgId, actorId: actor.id, operation: 'create', contacts,
      });
      return { duplicateConfirmationRequired: true, confirmationToken };
    }

    const { rows: [lead] } = await client.query(`INSERT INTO leads
      (org_id,team_id,full_name,dob,phone,email,guardian_name,guardian_phone,guardian_email,source,
       learning_needs,notes,interested_course_id,owner_id,created_by,availability_slots,status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'new') RETURNING *`,
    [actor.orgId, teamId, input.full_name, input.dob ?? null, contacts.phone, contacts.email,
      input.guardian_name ?? null, contacts.guardian_phone, contacts.guardian_email, input.source,
      input.learning_needs ?? null, input.notes ?? null, input.course_ids[0] ?? null, ownerId, actor.id,
      input.availability_slots ?? null]);

    if (input.course_ids.length) {
      await client.query(`INSERT INTO lead_courses(org_id,lead_id,course_id)
        SELECT $1,$2,unnest($3::uuid[])`, [actor.orgId, lead.id, input.course_ids]);
    }
    await appendLeadStageHistory(client, {
      orgId: actor.orgId, leadId: lead.id, fromStage: null, toStage: 'new', actorId: actor.id, requestId,
    });
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'create', entityType: 'lead', entityId: lead.id, ip,
      changes: { fields: ['team_id','full_name','dob','phone','email','guardian_name','guardian_phone','guardian_email','source','learning_needs','notes','availability_slots'],
        courseCount: input.course_ids.length, teamId, ownerId, initialStage: 'new' },
    });
    return { duplicateConfirmationRequired: false, lead, courseIds: input.course_ids };
  });
}

const EDITABLE_FIELDS = ['full_name','dob','phone','email','guardian_name','guardian_phone','guardian_email','source','learning_needs','notes','availability_slots'];
const CONTACT_FIELDS = ['phone','email','guardian_phone','guardian_email'];

export async function updateLead(actor, leadId, rawInput, { requestId, ip } = {}) {
  const input = updateLeadSchema.parse(rawInput);
  const provided = new Set(Object.keys(rawInput).filter((key) => !['expected_version','duplicate_confirmation_token'].includes(key)));
  if (!provided.size) throw new HttpError(400, 'No editable fields were provided');

  return tx(async (client) => {
    const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
    const { rows: [lead] } = await client.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 AND ${scope.clause} FOR UPDATE`,
    [leadId, actor.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    if (lead.archived_at) throw new HttpError(409, 'Archived leads cannot be edited', { code: 'ARCHIVED_LEAD' });
    assertLeadNotLost(lead);
    assertExpectedVersion(input.expected_version, lead.version);
    if (provided.has('source') && !LEAD_SOURCES.includes(input.source) && input.source !== lead.source) {
      throw new HttpError(400, 'Unsupported lead source', { fieldErrors: { source: ['Select an allowed source'] } });
    }

    const contactRequested = CONTACT_FIELDS.some((field) => provided.has(field));
    let contacts = null;
    let contactsChanged = false;
    if (contactRequested) {
      contacts = {
        phone: normalizeVietnamesePhone(provided.has('phone') ? input.phone : lead.phone, 'phone'),
        email: normalizeEmail(provided.has('email') ? input.email : lead.email),
        guardian_phone: normalizeVietnamesePhone(provided.has('guardian_phone') ? input.guardian_phone : lead.guardian_phone, 'guardian_phone'),
        guardian_email: normalizeEmail(provided.has('guardian_email') ? input.guardian_email : lead.guardian_email),
      };
      if (!contacts.phone && !contacts.email) {
        throw new HttpError(400, 'At least one learner contact method is required', { fieldErrors: { phone: ['Phone or email is required'] } });
      }
      contactsChanged = CONTACT_FIELDS.some((field) => contacts[field] !== (lead[field] ?? null));
    }

    const { rows: currentCourseRows } = await client.query(
      'SELECT course_id FROM lead_courses WHERE org_id=$1 AND lead_id=$2 ORDER BY course_id', [actor.orgId, lead.id]);
    const currentCourseIds = currentCourseRows.length
      ? currentCourseRows.map((row) => row.course_id)
      : (lead.interested_course_id ? [lead.interested_course_id] : []);
    const courseIds = provided.has('course_ids') ? input.course_ids : null;
    if (courseIds) await assertCoursesBelongToOrg(client, actor.orgId, courseIds);
    const sameCourseSet = (left, right) => left.length === right.length &&
      [...left].sort().every((courseId, index) => courseId === [...right].sort()[index]);
    const courseIdsChanged = Boolean(courseIds && !sameCourseSet(courseIds, currentCourseIds));

    if (contactsChanged) {
      await lockLeadContactKeys(client, actor.orgId, contacts);
      if (input.duplicate_confirmation_token) {
        await consumeDuplicateConfirmation(client, {
          token: input.duplicate_confirmation_token, orgId: actor.orgId,
          actorId: actor.id, operation: 'edit', contacts,
        });
      } else if (await hasLeadContactMatch(client, actor.orgId, contacts, lead.id)) {
        const confirmationToken = await issueDuplicateConfirmation(client, {
          orgId: actor.orgId, actorId: actor.id, operation: 'edit', contacts,
        });
        return { duplicateConfirmationRequired: true, confirmationToken };
      }
    } else if (input.duplicate_confirmation_token) {
      throw new HttpError(400, 'Duplicate confirmation requires a contact change');
    }

    const values = [];
    const assignments = [];
    const changedFields = [];
    const comparable = (field, value) => field === 'dob' && value
      ? new Date(value).toISOString().slice(0,10)
      : Array.isArray(value) ? value.join(',') : value ?? null;
    for (const field of EDITABLE_FIELDS.filter((name) => !CONTACT_FIELDS.includes(name))) {
      if (!provided.has(field)) continue;
      const value = input[field] ?? null;
      if (comparable(field, value) === comparable(field, lead[field])) continue;
      values.push(value);
      assignments.push(`${field}=$${values.length}`);
      changedFields.push(field);
    }
    if (contacts) {
      for (const field of CONTACT_FIELDS) {
        if (contacts[field] === (lead[field] ?? null)) continue;
        values.push(contacts[field]);
        assignments.push(`${field}=$${values.length}`);
        changedFields.push(field);
      }
    }
    if (courseIdsChanged) {
      values.push(courseIds[0] ?? null);
      assignments.push(`interested_course_id=$${values.length}`);
      changedFields.push('course_ids');
    }
    if (!assignments.length && !courseIdsChanged) {
      return { duplicateConfirmationRequired: false, lead, courseIds: currentCourseIds };
    }
    values.push(lead.id, actor.orgId);
    const { rows: [saved] } = await client.query(`UPDATE leads SET ${assignments.join(',')},
      version=version+1,updated_at=now() WHERE id=$${values.length - 1} AND org_id=$${values.length} RETURNING *`, values);

    if (courseIdsChanged) {
      await client.query('DELETE FROM lead_courses WHERE org_id=$1 AND lead_id=$2', [actor.orgId, lead.id]);
      if (courseIds.length) await client.query(`INSERT INTO lead_courses(org_id,lead_id,course_id)
        SELECT $1,$2,unnest($3::uuid[])`, [actor.orgId, lead.id, courseIds]);
    }
    const { rows: courseRows } = await client.query('SELECT course_id FROM lead_courses WHERE org_id=$1 AND lead_id=$2 ORDER BY course_id', [actor.orgId, lead.id]);
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'update', entityType: 'lead', entityId: lead.id, ip,
      changes: { fields: changedFields, version: saved.version },
    });
    return { duplicateConfirmationRequired: false, lead: saved, courseIds: courseRows.map((row) => row.course_id) };
  });
}
