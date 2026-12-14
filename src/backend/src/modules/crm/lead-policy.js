import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';

export function leadReadScopeClause(actor, column, startIdx) {
  if (!['manager','counselor'].includes(actor.role)) throw new HttpError(403, 'Lead Management is not permitted');
  const scope = scopeClause(actor, column, startIdx);
  if (actor.role !== 'manager') return scope;
  return {
    clause: `(${scope.clause} OR ${column} IS NULL)`,
    params: scope.params,
  };
}

export function leadAssignmentScopeClause(actor, column, startIdx) {
  if (actor.role !== 'manager') throw new HttpError(403, 'Lead assignment is not permitted');
  return leadReadScopeClause(actor, column, startIdx);
}

export function leadTeamReadScopeClause(actor, ownerColumn, teamColumn, startIdx) {
  if (!['manager','counselor'].includes(actor.role)) throw new HttpError(403, 'Lead Management is not permitted');
  if (actor.role === 'manager') {
    if (actor.teamId == null) return { clause: 'FALSE', params: [] };
    return { clause: `${teamColumn}=$${startIdx}`, params: [actor.teamId] };
  }
  return {
    clause: `${teamColumn} IS NOT NULL AND ${ownerColumn}=$${startIdx}`,
    params: [actor.id],
  };
}

export const LEAD_STAGES = Object.freeze(['new','contacted','consulting','trial','enrolled','lost']);
const TRANSITIONS = Object.freeze({
  new: ['contacted','lost'],
  contacted: ['consulting','lost'],
  consulting: ['trial','enrolled','lost'],
  trial: ['enrolled','lost'],
  lost: ['new'],
  enrolled: [],
});

export function allowedStageTargets(fromStage, role) {
  const targets = TRANSITIONS[fromStage] ?? [];
  if (fromStage === 'lost' && role !== 'manager') return [];
  return [...targets];
}

export function assertStageTransition(fromStage, toStage, { role, reason } = {}) {
  if (!LEAD_STAGES.includes(fromStage) || !LEAD_STAGES.includes(toStage) || !TRANSITIONS[fromStage]?.includes(toStage)) {
    throw new HttpError(409, 'Stage transition is not allowed', { code: 'STAGE_TRANSITION_CONFLICT' });
  }
  if (fromStage === 'lost' && role !== 'manager') throw new HttpError(403, 'Only a Manager may reopen a Lost lead');
  if ((toStage === 'lost' || fromStage === 'lost') && !String(reason ?? '').trim()) {
    throw new HttpError(400, 'A reason is required for this transition', { fieldErrors: { reason: ['Required'] } });
  }
}

export function assertArchiveAllowed(actor, lead) {
  if (actor.role !== 'manager') throw new HttpError(403, 'Only a Manager may archive a lead');
  if (lead.archived_at) throw new HttpError(409, 'Lead is already archived', { code: 'ARCHIVE_CONFLICT' });
  if (lead.status === 'enrolled') throw new HttpError(409, 'Enrolled leads cannot be archived', { code: 'ARCHIVE_CONFLICT' });
}

export function assertAssignmentNote(stage, note) {
  if (['enrolled','lost'].includes(stage) && String(note ?? '').trim().length < 10) {
    throw new HttpError(400, 'A handover note of at least 10 characters is required', {
      fieldErrors: { note: ['Use at least 10 characters'] },
    });
  }
}

export function assertExpectedVersion(expectedVersion, currentVersion) {
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 1) {
    throw new HttpError(400, 'A valid expected version is required', { fieldErrors: { expected_version: ['Required'] } });
  }
  if (expectedVersion !== currentVersion) {
    throw new HttpError(409, 'Lead changed since it was loaded', { code: 'STALE_LEAD_VERSION' });
  }
}

export async function requireEligibleCounselor(client, actor, counselorId, { sameTeam = actor.role === 'manager' } = {}) {
  if (actor.role !== 'manager') throw new HttpError(403, 'Lead assignment is not permitted');
  const { rows: [counselor] } = await client.query(`SELECT id,org_id,team_id,role,is_active
    FROM users WHERE id=$1 AND org_id=$2 FOR SHARE`, [counselorId, actor.orgId]);
  if (!counselor || !counselor.is_active || counselor.role !== 'counselor') {
    throw new HttpError(400, 'Assignee is not eligible', { fieldErrors: { owner_id: ['Select an active Counselor'] } });
  }
  if (sameTeam && (actor.teamId == null || counselor.team_id !== actor.teamId)) {
    throw new HttpError(403, 'Assignee is outside the Manager team');
  }
  return counselor;
}

export async function resolveCreateOwner(client, actor, requestedOwnerId) {
  if (actor.role === 'counselor') {
    if (requestedOwnerId && requestedOwnerId !== actor.id) throw new HttpError(403, 'Counselors may only create leads for themselves');
    return actor.id;
  }
  if (actor.role !== 'manager') throw new HttpError(403, 'Lead creation is not permitted');
  if (!requestedOwnerId) return null;
  const assignee = await requireEligibleCounselor(client, actor, requestedOwnerId, { sameTeam: true });
  return assignee.id;
}
