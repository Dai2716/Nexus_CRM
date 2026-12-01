// F04/UC-002 boundary: return the latest completed placement level (CEFR) for a Lead, or null.
// Placement results are not stored yet. Until F04 provides them, the level is reported as missing, never inferred.
export async function resolveAssessedLevel(_client, { orgId: _orgId, leadId: _leadId }) {
  return null;
}
