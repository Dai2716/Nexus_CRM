import api from './client.js';
import { withDraftDeadline } from './draftDeadline.js';

export { withDraftDeadline } from './draftDeadline.js';

export const fetchDraftContext = (leadId, signal) => withDraftDeadline(
  (requestSignal) => api.get('/ai/email-drafts/context', { params: { leadId }, signal: requestSignal }), { signal });
export const requestDraft = (input, signal) => withDraftDeadline(
  (requestSignal) => api.post('/ai/email-drafts/generate', input, { signal: requestSignal }), { signal });
