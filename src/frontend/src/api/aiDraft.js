import api from './client.js';

// One wall-clock budget includes Axios authentication refresh/retry. Aborting
// the signal also prevents a late refresh from restarting this operation.
export async function withDraftDeadline(work, { signal, timeout = 20000 } = {}) {
  const controller = new AbortController();
  let rejectAbort; let timedOut = false;
  const interrupted = new Promise((_, reject) => { rejectAbort = reject; });
  const abort = () => {
    controller.abort();
    rejectAbort(Object.assign(new Error('Draft request ended'), { code: timedOut ? 'CLIENT_TIMEOUT' : 'ERR_CANCELED' }));
  };
  signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => { timedOut = true; abort(); }, timeout);
  try {
    if (signal?.aborted) abort();
    return await Promise.race([interrupted, Promise.resolve().then(() => {
      if (controller.signal.aborted) throw Object.assign(new Error('Draft request ended'), { code: 'ERR_CANCELED' });
      return work(controller.signal);
    })]);
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', abort); }
}

export const fetchDraftContext = (leadId, signal) => withDraftDeadline(
  (requestSignal) => api.get('/ai/email-drafts/context', { params: { leadId }, signal: requestSignal }), { signal });
export const requestDraft = (input, signal) => withDraftDeadline(
  (requestSignal) => api.post('/ai/email-drafts/generate', input, { signal: requestSignal }), { signal });
