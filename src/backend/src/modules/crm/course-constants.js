import { z } from 'zod';
import { HttpError } from '../../utils/errors.js';

export const CEFR_LEVELS = Object.freeze(['A1','A2','B1','B2','C1','C2']);
export const SCHEDULE_SLOTS = Object.freeze(['weekday_morning','weekday_afternoon','weekday_evening',
  'weekend_morning','weekend_afternoon','weekend_evening']);

// Non-empty, unique slots, always stored in SCHEDULE_SLOTS order.
export const slotsSchema = z.array(z.enum(SCHEDULE_SLOTS)).min(1)
  .refine((slots) => new Set(slots).size === slots.length, { message: 'Slots must be unique' })
  .transform((slots) => SCHEDULE_SLOTS.filter((slot) => slots.includes(slot)));

// An empty selection and null both mean "not recorded".
export const availabilitySchema = z.union([z.null(), z.array(z.never()).length(0).transform(() => null), slotsSchema]);

export const seatAvailability = (remaining) => remaining <= 0 ? 'Full' : remaining <= 3 ? 'Limited' : 'Available';

export function assertVersion(expected, current, code) {
  if (expected !== current) throw new HttpError(409, 'Record changed since it was loaded', { code });
}
