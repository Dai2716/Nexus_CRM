import { pool } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';

// Connection acquisition and every statement share the request deadline. A
// connection acquired after cancellation is released without starting work.
export async function withAITransaction(scope, work, { readOnly = false } = {}) {
  scope.assertActive();
  const client = await pool.connect();
  let begun = false; let destroy = false;
  const query = async (text, values) => {
    scope.assertActive();
    const budget = Math.max(1, scope.remainingMs());
    await client.query({ text: "SELECT set_config('statement_timeout',$1,true),set_config('lock_timeout',$1,true)",
      values: [String(budget)], query_timeout: budget });
    scope.assertActive();
    const result = await client.query({ text, values, query_timeout: Math.max(1, scope.remainingMs()) });
    scope.assertActive();
    return result;
  };
  try {
    scope.assertActive();
    begun = true;
    await client.query({ text: `BEGIN ISOLATION LEVEL ${readOnly ? 'REPEATABLE READ READ ONLY' : 'READ COMMITTED'}`,
      query_timeout: Math.max(1, scope.remainingMs()) });
    const result = await work({ query });
    scope.assertActive();
    await client.query({ text: 'COMMIT', query_timeout: Math.max(1, scope.remainingMs()) });
    begun = false;
    return result;
  } catch (error) {
    if (begun) {
      try { await client.query({ text: 'ROLLBACK', query_timeout: 1000 }); } catch { destroy = true; }
    }
    scope.assertActive();
    // PostgreSQL/client statement timers can expire just before the outer JS
    // deadline (rounding/scheduling). They still exhausted this request's budget.
    if (['55P03', '57014'].includes(error.code) || error.message === 'Query read timeout') {
      throw new HttpError(504, 'AI generation timed out', { code: 'PROVIDER_TIMEOUT' });
    }
    if (['ECONNREFUSED', 'ETIMEDOUT'].includes(error.code)) {
      throw new HttpError(503, 'Service unavailable');
    }
    throw error;
  } finally { client.release(destroy); }
}
