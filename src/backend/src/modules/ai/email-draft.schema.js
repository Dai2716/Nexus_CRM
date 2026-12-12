import { z } from 'zod';

export const EMAIL_DRAFT_OPERATIONS = Object.freeze(['generate', 'regenerate', 'rewrite']);
export const EMAIL_DRAFT_PURPOSES = Object.freeze(['consultation', 'follow_up', 'appointment_confirmation', 'trial_reminder']);
export const EMAIL_DRAFT_LANGUAGES = Object.freeze(['vi', 'en']);
export const EMAIL_DRAFT_TONES = Object.freeze(['professional', 'friendly']);
export const AI_MODES = Object.freeze(['disabled', 'mock', 'live']);
export const EMAIL_DRAFT_LIMITS = Object.freeze({ subject: 200, body: 8000, feedback: 1000 });

const option = (values) => z.enum(values, { errorMap: () => ({ message: 'Invalid value' }) });
const uuid = z.string().uuid({ message: 'Invalid identifier' });
const appointmentPurposes = ['appointment_confirmation', 'trial_reminder'];

export const aiModeSchema = option(AI_MODES);

// Keep the user's exact subject/body, including outer whitespace and body line breaks.
// String limits use JavaScript UTF-16 length; only feedback is trimmed.
const text = (maximum) => z.string().min(1, { message: 'Required' })
  .max(maximum, { message: 'Text is too long' })
  .refine((value) => value.trim().length > 0, { message: 'Text must not be blank' });

export const emailDraftTextSchema = z.object({
  subject: text(EMAIL_DRAFT_LIMITS.subject)
    .refine((value) => !/[\r\n]/.test(value), { message: 'Subject must be a single line' }),
  body: text(EMAIL_DRAFT_LIMITS.body),
}).strict();

export const emailDraftContextQuerySchema = z.object({ leadId: uuid }).strict();

// These schemas check shape and values only. Services must separately authorize the
// current identity/Lead and validate course/appointment associations before AI use.
export const emailDraftRequestSchema = z.object({
  operation: option(EMAIL_DRAFT_OPERATIONS),
  leadId: uuid,
  courseId: uuid,
  purpose: option(EMAIL_DRAFT_PURPOSES),
  language: option(EMAIL_DRAFT_LANGUAGES),
  tone: option(EMAIL_DRAFT_TONES),
  appointmentId: uuid.optional(),
  currentDraft: emailDraftTextSchema.optional(),
  feedback: z.string().trim().max(EMAIL_DRAFT_LIMITS.feedback, { message: 'Feedback is too long' }).optional(),
}).strict().superRefine((input, ctx) => {
  const issue = (field, message) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });

  if (appointmentPurposes.includes(input.purpose)) {
    if (input.appointmentId === undefined) issue('appointmentId', 'Select an appointment for this purpose');
  } else if (Object.hasOwn(input, 'appointmentId')) {
    issue('appointmentId', 'Appointment is not allowed for this purpose');
  }

  if (input.operation === 'rewrite') {
    if (input.currentDraft === undefined) issue('currentDraft', 'Provide the current subject and body');
  } else {
    if (Object.hasOwn(input, 'currentDraft')) issue('currentDraft', 'Current draft is only allowed for rewrite');
    if (Object.hasOwn(input, 'feedback')) issue('feedback', 'Feedback is only allowed for rewrite');
  }
});
