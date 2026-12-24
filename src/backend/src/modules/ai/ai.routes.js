import { Router } from 'express';
import { env } from '../../config/env.js';
import { authorize } from '../../middleware/auth.js';
import { asyncHandler as ah } from '../../utils/errors.js';
import { createAIProvider } from './ai-provider.js';
import { getEmailDraftOptions, generateEmailDraft } from './email-draft.service.js';

export function createAIRouter({ provider = createAIProvider(env), timeout = 19000 } = {}) {
  const r = Router();
  r.get('/email-drafts/context', authorize('manager', 'counselor'), ah(async (req, res) => {
    res.json(await getEmailDraftOptions(req.user, req.query, { mode: provider.mode }));
  }));
  r.post('/email-drafts/generate', authorize('manager', 'counselor'), ah(async (req, res) => {
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    const onClose = () => { if (!res.writableEnded) onAbort(); };
    req.once('aborted', onAbort);
    res.once('close', onClose);
    try {
      const result = await generateEmailDraft(req.user, req.body, { provider, timeout, signal: controller.signal });
      if (!controller.signal.aborted && !res.destroyed) res.json(result);
    } finally {
      req.off('aborted', onAbort);
      res.off('close', onClose);
    }
  }));
  // Retired operations fall through to the normal authenticated 404.
  // Historical stored drafts and audits are preserved.
  return r;
}
