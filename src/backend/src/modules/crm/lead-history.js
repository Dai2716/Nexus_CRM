export async function appendLeadStageHistory(client, {
  orgId, leadId, fromStage = null, toStage, actorId, reason = null, requestId = null,
}) {
  await client.query(`INSERT INTO lead_stage_history
    (org_id,lead_id,from_stage,to_stage,actor_id,reason,request_id)
    VALUES ($1,$2,$3,$4,$5,$6,$7)`,
  [orgId, leadId, fromStage, toStage, actorId, reason, requestId]);
}

export async function appendLeadAssignmentHistory(client, {
  orgId, leadId, fromOwnerId = null, toOwnerId, actorId, note = null, bulkOperationId = null,
}) {
  await client.query(`INSERT INTO lead_assignment_history
    (org_id,lead_id,from_owner_id,to_owner_id,actor_id,note,bulk_operation_id)
    VALUES ($1,$2,$3,$4,$5,$6,$7)`,
  [orgId, leadId, fromOwnerId, toOwnerId, actorId, note, bulkOperationId]);
}
