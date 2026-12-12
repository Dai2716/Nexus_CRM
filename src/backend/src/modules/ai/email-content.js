import { HttpError } from '../../utils/errors.js';
import { emailDraftTextSchema } from './email-draft.schema.js';

const MAX_RESPONSE_LENGTH = 65536;
const invalidResponse = () => new HttpError(503, 'The AI response could not be used', { code: 'AI_INVALID_RESPONSE' });

// Extract text only. Tool/thinking output, truncated replies and surrounding prose
// are not an email draft. Factual/context checks are handled by the context service.
export function parseEmailDraftMessage(message) {
  if (!message || message.type !== 'message' || message.role !== 'assistant' || message.stop_reason !== 'end_turn'
    || !Array.isArray(message.content) || message.content.length === 0) throw invalidResponse();

  let length = 0;
  const parts = [];
  for (const block of message.content) {
    if (!block || block.type !== 'text' || typeof block.text !== 'string') throw invalidResponse();
    length += block.text.length;
    if (length > MAX_RESPONSE_LENGTH) throw invalidResponse();
    parts.push(block.text);
  }

  let text = parts.join('').trim();
  const fence = /^```(?:json)?[\t ]*\r?\n([\s\S]*)\r?\n```$/i.exec(text);
  if (fence) text = fence[1];
  try {
    const result = emailDraftTextSchema.safeParse(JSON.parse(text));
    if (!result.success) throw invalidResponse();
    return result.data;
  } catch {
    // JSON/Zod errors may contain the original response; never attach them as a cause.
    throw invalidResponse();
  }
}
