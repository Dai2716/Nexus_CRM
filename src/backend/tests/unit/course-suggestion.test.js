import test from 'node:test';
import assert from 'node:assert/strict';
import { rankSuggestions } from '../../src/modules/crm/course-suggestion.js';
import { availabilitySchema, seatAvailability } from '../../src/modules/crm/course-constants.js';

const profile = { courseIds: ['ielts'], assessedLevel: 'B2', availabilitySlots: ['weekday_evening', 'weekend_morning'] };
let sequence = 0;
const row = (extra = {}) => ({ course_id: 'ielts', course_code: 'I', course_name: 'IELTS', course_level: 'B2', duration_weeks: 12,
  tuition: 100, course_status: 'open', intake_id: `i${String(sequence += 1).padStart(3, '0')}`, intake_code: 'X', start_date: '2027-01-01',
  end_date: '2027-03-01', schedule: 'Mon', schedule_slots: ['weekday_evening'], capacity: 10, occupancy: 0, status: 'upcoming', ...extra });
const codes = (result) => result.map((item) => item.intake_code);

test('AC-403 all eight rule combinations score one point per satisfied rule', () => {
  for (const goal of [true, false]) for (const level of [true, false]) for (const schedule of [true, false]) {
    const [result] = rankSuggestions(profile, [row({ course_id: goal ? 'ielts' : 'other', course_level: level ? 'B2' : 'B1',
      schedule_slots: schedule ? ['weekday_evening'] : ['weekday_morning'] })]);
    const score = [goal, level, schedule].filter(Boolean).length;
    if (!score) assert.equal(result, undefined);
    else {
      assert.equal(result.score, score);
      assert.deepEqual(result.matches, { goal, level, schedule });
      assert.equal(result.requires_interest, !goal); // AC-407
    }
  }
});
test('schedule matches only when every intake slot is available; adjacent levels do not match', () => {
  const matches = (slots) => rankSuggestions(profile, [row({ schedule_slots: slots })])[0].matches.schedule;
  assert.equal(matches(['weekday_evening', 'weekend_morning']), true);
  assert.equal(matches(['weekday_evening', 'weekend_evening']), false);
  for (const level of ['A1', 'A2', 'B1', 'C1', 'C2']) assert.equal(rankSuggestions(profile, [row({ course_level: level })])[0].matches.level, false);
});
test('AC-404 order: score, seats, name, start date, intake ID; input order is irrelevant', () => {
  const rows = [
    row({ intake_code: '7', course_id: 'other', course_name: 'AAA' }),
    row({ intake_code: '6', course_name: 'AAA', occupancy: 10 }),
    row({ intake_code: '5', course_name: 'B', start_date: '2027-02-01' }),
    row({ intake_code: '4', course_name: 'B', start_date: '2027-01-02', intake_id: 'z2' }),
    row({ intake_code: '3', course_name: 'B', start_date: '2027-01-02', intake_id: 'z1' }),
    row({ intake_code: '2', course_name: 'A', start_date: '2027-03-01', occupancy: 9 }),
    row({ intake_code: '1', course_name: 'A', start_date: '2027-01-01' })];
  const expected = ['1', '2', '3', '4', '5', '6', '7'];
  for (let shift = 0; shift < rows.length; shift += 1) {
    const input = [...rows.slice(shift), ...rows.slice(0, shift)]; const copy = structuredClone(input);
    assert.deepEqual(codes(rankSuggestions(profile, input)), expected);
    assert.deepEqual(input, copy);
  }
});
test('AC-405 unconfigured, hidden and non-upcoming rows are excluded, zero tuition is configured', () => {
  for (const extra of [{ course_level: null }, { duration_weeks: null }, { tuition: null }, { schedule_slots: null }, { schedule_slots: [] },
    { course_status: 'closed' }, { course_status: 'draft' }, { status: 'active' }, { status: 'closed' }, { status: 'cancelled' }]) {
    assert.deepEqual(rankSuggestions(profile, [row(extra)]), [], JSON.stringify(extra));
  }
  assert.equal(rankSuggestions(profile, [row({ tuition: 0 })]).length, 1);
});
test('AC-303/AC-406 seat labels at their boundaries', () => {
  assert.deepEqual([0, 1, 3, 4].map(seatAvailability), ['Full', 'Limited', 'Limited', 'Available']);
  const [full] = rankSuggestions(profile, [row({ occupancy: 10 })]);
  assert.deepEqual([full.availability, full.remaining_seats], ['Full', 0]);
});
test('availability input clears with empty/null and normalizes order', () => {
  assert.equal(availabilitySchema.parse([]), null);
  assert.equal(availabilitySchema.parse(null), null);
  assert.deepEqual(availabilitySchema.parse(['weekend_morning', 'weekday_evening']), ['weekday_evening', 'weekend_morning']);
  for (const bad of [['x'], ['weekday_evening', 'weekday_evening'], 'weekday_evening', [null]]) assert.equal(availabilitySchema.safeParse(bad).success, false);
});
