import { CEFR_LEVELS } from './course-constants.js';
import { getLatestAssessedLevel } from './trial-result.service.js';

// F04/UC-002 boundary: F04 owns the query for the latest completed placement or trial result.
// F05 accepts only a CEFR level (D-01). Case and surrounding spaces are ignored; any other text,
// such as "IELTS 6.5", is reported as missing and is never mapped or replaced by an older result.
export async function resolveAssessedLevel(client, { orgId, leadId }) {
  const level = await getLatestAssessedLevel(client, orgId, leadId);
  const normalized = typeof level === 'string' ? level.trim().toUpperCase() : null;
  return CEFR_LEVELS.includes(normalized) ? normalized : null;
}
