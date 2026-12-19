import { env } from '../../config/env.js';
import { tx } from '../../db/pool.js';
import { emailDraftContextQuerySchema, emailDraftRequestSchema } from './email-draft.schema.js';
import { loadEmailContext, emailContextOptions, selectEmailDraftContext } from './email-context.service.js';
import { readAIQuota, reserveAIQuota, releaseUndispatchedQuota } from './ai-quota.service.js';
import { withAIDeadline } from './ai-provider.js';
import { withAITransaction } from './ai-transaction.js';
import { prepareEmailDraftContent } from './email-content.js';
import { HttpError } from '../../utils/errors.js';

// Read options and quota in one authorized, read-only snapshot. Never call the
// provider or serialize the internal personalization/contact/consultation data.
export async function getEmailDraftOptions(identity, rawQuery, { mode = env.aiMode } = {}) {
  const { leadId } = emailDraftContextQuerySchema.parse(rawQuery);
  return tx(async (client) => {
    const context = await loadEmailContext(client, identity, leadId);
    const quota = await readAIQuota(client, context.actor);
    return { ...emailContextOptions(context), mode, quota };
  }, { isolation: 'REPEATABLE READ', readOnly: true });
}

export async function generateEmailDraft(identity, rawInput, { provider, signal, timeout = 19000 }) {
  const input = emailDraftRequestSchema.parse(rawInput);
  return withAIDeadline(async (scope) => {
    let prepared; let reservation; let dispatched = false;
    try {
      const context = await withAITransaction(scope,
        (client) => loadEmailContext(client, identity, input.leadId), { readOnly: true });
      scope.assertActive();
      prepared = prepareEmailDraftContent(selectEmailDraftContext(context, input), input);
      provider.assertAvailable();
      scope.assertActive();
      reservation = await reserveAIQuota(identity, input.leadId, scope);
      scope.assertActive();
      provider.assertAvailable();
      const { subject, body, mode } = await provider.generateDraft(prepared.providerRequest, {
        signal: scope.signal, deadlineAt: scope.deadlineAt,
        onDispatch: () => { scope.assertActive(); dispatched = true; },
      });
      scope.assertActive();
      return { ...prepared.finalizeDraft({ subject, body }), mode, quota: reservation.quota };
    } catch (error) {
      if (reservation && dispatched && error instanceof HttpError) {
        throw new HttpError(error.status, error.message, { ...error.details, ...reservation.quota });
      }
      throw error;
    } finally {
      prepared?.dispose();
      if (reservation && !dispatched) await releaseUndispatchedQuota(reservation);
    }
  }, { signal, timeout });
}
