import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { resolveAssessedLevel } from './assessed-level.js';
import { CEFR_LEVELS } from './course-constants.js';
import { rankSuggestions } from './course-suggestion.js';
import { leadTeamReadScopeClause } from './lead-policy.js';

// `resolveLevel` is injectable so F05 can be tested independently of F04 storage.
export async function suggestCourses(actor, leadId, { resolveLevel = resolveAssessedLevel } = {}) {
  const id = z.string().uuid().parse(leadId);
<<<<<<< HEAD
  leadReadScopeClause(actor, 'l.owner_id', 3);
  return tx((client) => loadCourseSuggestions(client, actor, id, { resolveLevel }),
    { readOnly: true, isolation: 'REPEATABLE READ' });
}

// Share the existing F05 read inside an authorized caller's transaction.
// This primitive never opens a transaction or changes F05 ranking/profile rules.
export async function loadCourseSuggestions(client, actor, leadId, { resolveLevel = resolveAssessedLevel } = {}) {
  const id = z.string().uuid().parse(leadId);
  const scope = leadReadScopeClause(actor, 'l.owner_id', 3);
  const { rows: [lead] } = await client.query(`SELECT l.id,l.learning_needs,l.availability_slots,l.interested_course_id
    FROM leads l WHERE l.id=$1 AND l.org_id=$2 AND l.archived_at IS NULL AND ${scope.clause}`,
  [id, actor.orgId, ...scope.params]);
  if (!lead) throw new HttpError(404, 'Lead not found');

  const { rows: interests } = await client.query(
    'SELECT course_id FROM lead_courses WHERE org_id=$1 AND lead_id=$2 ORDER BY course_id', [actor.orgId, id]);
  const courseIds = interests.length ? interests.map((row) => row.course_id)
    : (lead.interested_course_id ? [lead.interested_course_id] : []);
  const assessedLevel = await resolveLevel(client, { orgId: actor.orgId, leadId: id });
  const availabilitySlots = lead.availability_slots ?? [];

  const missing = [
    ...(courseIds.length ? [] : ['course_interest']),
    ...(CEFR_LEVELS.includes(assessedLevel) ? [] : ['assessed_level']),
    ...(availabilitySlots.length ? [] : ['availability_slots']),
  ];
  if (missing.length) {
    throw new HttpError(422, 'Complete all three learning-profile inputs before generating course suggestions',
      { code: 'INSUFFICIENT_LEARNING_PROFILE', missing });
  }

  const { rows: candidates } = await client.query(`SELECT c.id AS course_id,c.code AS course_code,c.name AS course_name,
      c.level AS course_level,c.duration_weeks,c.tuition::float8 AS tuition,c.status AS course_status,
      ci.id AS intake_id,ci.intake_code,ci.start_date::text AS start_date,ci.end_date::text AS end_date,
      ci.schedule,ci.schedule_slots,ci.capacity,ci.occupancy,ci.status
    FROM class_intakes ci JOIN courses c ON c.id=ci.course_id AND c.org_id=ci.org_id
    WHERE ci.org_id=$1 AND ci.status='upcoming' AND c.status='open'`, [actor.orgId]);
  return {
    lead_id: id,
    profile: { learning_needs: lead.learning_needs, course_ids: courseIds,
      assessed_level: assessedLevel, availability_slots: availabilitySlots },
    data: rankSuggestions({ courseIds, assessedLevel, availabilitySlots }, candidates),
  };
=======
  const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
  return tx(async (client) => {
    const { rows: [lead] } = await client.query(`SELECT l.id,l.learning_needs,l.availability_slots,l.interested_course_id
      FROM leads l WHERE l.id=$1 AND l.org_id=$2 AND l.archived_at IS NULL AND ${scope.clause}`,
    [id, actor.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');

    const { rows: interests } = await client.query(
      'SELECT course_id FROM lead_courses WHERE org_id=$1 AND lead_id=$2 ORDER BY course_id', [actor.orgId, id]);
    const courseIds = interests.length ? interests.map((row) => row.course_id)
      : (lead.interested_course_id ? [lead.interested_course_id] : []);
    const assessedLevel = await resolveLevel(client, { orgId: actor.orgId, leadId: id });
    const availabilitySlots = lead.availability_slots ?? [];

    const missing = [
      ...(courseIds.length ? [] : ['course_interest']),
      ...(CEFR_LEVELS.includes(assessedLevel) ? [] : ['assessed_level']),
      ...(availabilitySlots.length ? [] : ['availability_slots']),
    ];
    if (missing.length) {
      throw new HttpError(422, 'Complete all three learning-profile inputs before generating course suggestions',
        { code: 'INSUFFICIENT_LEARNING_PROFILE', missing });
    }

    const { rows: candidates } = await client.query(`SELECT c.id AS course_id,c.code AS course_code,c.name AS course_name,
        c.level AS course_level,c.duration_weeks,c.tuition::float8 AS tuition,c.status AS course_status,
        ci.id AS intake_id,ci.intake_code,ci.start_date::text AS start_date,ci.end_date::text AS end_date,
        ci.schedule,ci.schedule_slots,ci.capacity,ci.occupancy,ci.status
      FROM class_intakes ci JOIN courses c ON c.id=ci.course_id AND c.org_id=ci.org_id
      WHERE ci.org_id=$1 AND ci.status='upcoming' AND c.status='open'`, [actor.orgId]);
    return {
      lead_id: id,
      profile: { learning_needs: lead.learning_needs, course_ids: courseIds,
        assessed_level: assessedLevel, availability_slots: availabilitySlots },
      data: rankSuggestions({ courseIds, assessedLevel, availabilitySlots }, candidates),
    };
  }, { readOnly: true, isolation: 'REPEATABLE READ' });
>>>>>>> origin/main
}
