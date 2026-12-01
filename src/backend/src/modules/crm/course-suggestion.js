import { seatAvailability } from './course-constants.js';

const compareText = (left, right) => left < right ? -1 : left > right ? 1 : 0;

// DEC-12: explicit rules only. One point each for goal, level and schedule.
export function rankSuggestions({ courseIds, assessedLevel, availabilitySlots }, candidates) {
  return candidates
    .filter((item) => item.course_status === 'open' && item.status === 'upcoming' && item.course_level
      && item.duration_weeks && item.tuition != null && item.schedule_slots?.length)
    .map((item) => {
      const matches = {
        goal: courseIds.includes(item.course_id),
        level: item.course_level === assessedLevel,
        schedule: item.schedule_slots.every((slot) => availabilitySlots.includes(slot)),
      };
      const remaining = item.capacity - item.occupancy;
      return {
        course_id: item.course_id, course_code: item.course_code, course_name: item.course_name,
        course_level: item.course_level, duration_weeks: item.duration_weeks, tuition: item.tuition,
        intake_id: item.intake_id, intake_code: item.intake_code, start_date: item.start_date, end_date: item.end_date,
        schedule: item.schedule, schedule_slots: item.schedule_slots, remaining_seats: remaining,
        availability: seatAvailability(remaining), score: Object.values(matches).filter(Boolean).length,
        matches, requires_interest: !matches.goal,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score
      || Number(b.remaining_seats > 0) - Number(a.remaining_seats > 0)
      || a.course_name.localeCompare(b.course_name, 'vi')
      || compareText(a.start_date, b.start_date)
      || compareText(a.intake_id, b.intake_id));
}
