import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { CEFR_LEVELS, SCHEDULE_SLOTS, assertVersion, seatAvailability } from './course-constants.js';

// Legacy courses.start_date/end_date/capacity are deliberately omitted: intakes own those values.
const COLUMNS = `id,code,name,program,curriculum,level,duration_weeks,tuition::float8 AS tuition,
  status,version,created_at,updated_at`;
const uuid = z.string().uuid();
const fields = {
  code: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(200),
  program: z.string().trim().min(1).max(200),
  curriculum: z.string().trim().min(1).max(5000),
  level: z.enum(CEFR_LEVELS),
  duration_weeks: z.number().int().positive().max(520),
  tuition: z.number().int().min(0).max(999999999999),
  status: z.enum(['open','closed']),
};
const createSchema = z.object({ ...fields, status: fields.status.default('open') }).strict();
const updateSchema = z.object(fields).partial().extend({
  expected_version: z.number().int().positive(),
  confirm_hide: z.boolean().optional(),
}).strict();
const listSchema = z.object({
  q: z.string().trim().max(200).optional(),
  status: z.enum(['open','closed','draft']).optional(),
  page: z.coerce.number().int().positive().max(100000).default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
}).strict();

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
});
const searchSchema = z.object({
  q: z.string().trim().max(200).optional(),
  level: z.enum(CEFR_LEVELS).optional(),
  slot: z.enum(SCHEDULE_SLOTS).optional(),
  start_from: dateOnly.optional(),
  start_to: dateOnly.optional(),
}).strict().refine((input) => !input.start_from || !input.start_to || input.start_from <= input.start_to, {
  message: 'Start range is reversed', path: ['start_to'],
});

function assertReader(actor) {
  if (!['admin','manager','counselor'].includes(actor.role)) throw new HttpError(403, 'Course access is not permitted');
}
function assertManager(actor) {
  if (actor.role !== 'manager') throw new HttpError(403, 'Only a Manager may manage courses');
}
function translateDuplicate(error) {
  if (error.code === '23505' && error.constraint === 'courses_org_id_code_key') {
    return new HttpError(409, 'This course code is already in use', { code: 'DUPLICATE_COURSE_CODE' });
  }
  return error;
}

export async function listCourses(actor, rawQuery = {}) {
  assertReader(actor);
  const { q, status, page, limit } = listSchema.parse(rawQuery);
  const params = [actor.orgId];
  const where = ['org_id=$1'];
  if (actor.role !== 'manager') where.push("status='open'");
  if (status) { params.push(status); where.push(`status=$${params.length}`); }
  if (q) {
    params.push(q);
    // strpos treats % and _ literally, unlike ILIKE.
    where.push(`strpos(lower(concat_ws(' ',name,code,program)),lower($${params.length}))>0`);
  }
  return tx(async (client) => {
    const { rows: [{ total }] } = await client.query(
      `SELECT count(*)::int AS total FROM courses WHERE ${where.join(' AND ')}`, params);
    const { rows } = await client.query(`SELECT ${COLUMNS} FROM courses WHERE ${where.join(' AND ')}
      ORDER BY created_at DESC,id LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, (page - 1) * limit]);
    return { data: rows, total, page, limit };
  }, { readOnly: true, isolation: 'REPEATABLE READ' });
}

export async function getCourse(actor, courseId) {
  assertReader(actor);
  const { rows: [course] } = await tx((client) => client.query(`SELECT ${COLUMNS} FROM courses
    WHERE id=$1 AND org_id=$2 ${actor.role === 'manager' ? '' : "AND status='open'"}`,
  [uuid.parse(courseId), actor.orgId]), { readOnly: true });
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
}

export async function createCourse(actor, rawInput, { ip } = {}) {
  assertManager(actor);
  const input = createSchema.parse(rawInput);
  const names = Object.keys(input);
  try {
    return await tx(async (client) => {
      const { rows: [course] } = await client.query(`INSERT INTO courses(org_id,${names.join(',')})
        VALUES ($1,${names.map((_, index) => `$${index + 2}`).join(',')}) RETURNING ${COLUMNS}`,
      [actor.orgId, ...Object.values(input)]);
      await appendAudit(client, {
        orgId: actor.orgId, actorId: actor.id, action: 'create', entityType: 'course', entityId: course.id, ip,
        changes: { code: course.code, level: course.level, tuition: course.tuition, status: course.status },
      });
      return course;
    });
  } catch (error) { throw translateDuplicate(error); }
}

export async function updateCourse(actor, courseId, rawInput, { ip } = {}) {
  assertManager(actor);
  const id = uuid.parse(courseId);
  const { expected_version: expected, confirm_hide: confirmed, ...updates } = updateSchema.parse(rawInput);
  const names = Object.keys(updates);
  if (!names.length) throw new HttpError(400, 'No course changes were provided');
  try {
    return await tx(async (client) => {
      // FOR UPDATE conflicts with intake creation's FOR SHARE, so a hide cannot miss a concurrent intake.
      const { rows: [current] } = await client.query(
        'SELECT status,version FROM courses WHERE id=$1 AND org_id=$2 FOR UPDATE', [id, actor.orgId]);
      if (!current) throw new HttpError(404, 'Course not found');
      assertVersion(expected, current.version, 'STALE_COURSE_VERSION');
      if (updates.status === 'closed' && current.status !== 'closed' && !confirmed) {
        const { rows: [{ count }] } = await client.query(`SELECT count(*)::int AS count FROM class_intakes
          WHERE org_id=$1 AND course_id=$2 AND status IN ('upcoming','active')`, [actor.orgId, id]);
        if (count) throw new HttpError(409, 'Hiding this course requires confirmation', {
          code: 'HIDE_CONFIRMATION_REQUIRED', affected_intakes: count,
        });
      }
      const { rows: [course] } = await client.query(`UPDATE courses
        SET ${names.map((name, index) => `${name}=$${index + 3}`).join(',')},version=version+1,updated_at=now()
        WHERE id=$1 AND org_id=$2 RETURNING ${COLUMNS}`, [id, actor.orgId, ...Object.values(updates)]);
      await appendAudit(client, {
        orgId: actor.orgId, actorId: actor.id, action: 'update', entityType: 'course', entityId: id, ip,
        changes: { fields: names, version: course.version, fromStatus: current.status, status: course.status },
      });
      return course;
    });
  } catch (error) { throw translateDuplicate(error); }
}

export async function searchCourses(actor, rawQuery = {}) {
  if (!['manager','counselor'].includes(actor.role)) throw new HttpError(403, 'Course search is not permitted');
  const { q, level, slot, start_from: from, start_to: to } = searchSchema.parse(rawQuery);
  return tx(async (client) => {
    const { rows: courses } = await client.query(`SELECT ${COLUMNS} FROM courses
      WHERE org_id=$1 AND status='open'
        AND ($2::text IS NULL OR strpos(lower(concat_ws(' ',name,code,program,curriculum)),lower($2))>0)
        AND ($3::text IS NULL OR level=$3)
      ORDER BY name,id`, [actor.orgId, q || null, level ?? null]);
    const { rows: intakes } = await client.query(`SELECT id,course_id,intake_code,start_date::text AS start_date,
        end_date::text AS end_date,schedule,schedule_slots,instructor_name,capacity,occupancy,status,
        capacity-occupancy AS remaining_seats
      FROM class_intakes WHERE org_id=$1 AND course_id=ANY($2::uuid[]) AND status IN ('upcoming','active')
        AND ($3::text IS NULL OR $3=ANY(schedule_slots))
        AND ($4::date IS NULL OR start_date>=$4::date) AND ($5::date IS NULL OR start_date<=$5::date)
      ORDER BY class_intakes.start_date,intake_code`,
    [actor.orgId, courses.map((course) => course.id), slot ?? null, from ?? null, to ?? null]);
    const data = courses.map((course) => ({ ...course, intakes: intakes
      .filter((intake) => intake.course_id === course.id)
      .map((intake) => ({ ...intake, availability: seatAvailability(intake.remaining_seats) })) }));
    const intakeFilter = slot || from || to;
    return { data: intakeFilter ? data.filter((course) => course.intakes.length) : data };
  }, { readOnly: true, isolation: 'REPEATABLE READ' });
}
